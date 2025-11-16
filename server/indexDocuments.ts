import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { generateEmbedding } from './embeddings';
import * as db from './db';

const execAsync = promisify(exec);
const AGREEMENTS_DIR = '/home/ubuntu/upload/IA Acordos';

/**
 * Temas-chave para identificar documentos relevantes
 */
const RELEVANT_THEMES = {
  salvaguardas: ['salvaguard', 'safeguard', 'emergenc', 'medida.*emergência'],
  quotas: ['quota', 'cuota', 'contingente', 'trq', 'tariff.*quota'],
  origem: ['origin', 'origen', 'regra.*origem', 'rule.*origin', 'certificado.*origem'],
  sanitaria: ['sanit', 'phytosanit', 'sps', 'saúde', 'salud', 'health'],
  barreira_tecnica: ['tbt', 'technical.*barrier', 'barreira.*técnica', 'regulamento.*técnico'],
  propriedade_intelectual: ['intellectual.*property', 'propriedade.*intelectual', 'trips', 'patent', 'copyright'],
  servicos: ['service', 'servico', 'servicio', 'trade.*service'],
  investimento: ['investment', 'investimento', 'inversión', 'investor'],
  compras_publicas: ['procurement', 'compra.*governamental', 'compra.*pública', 'licitação'],
  controversia: ['dispute', 'controvérsia', 'controversia', 'arbitr'],
  tarifa: ['tariff', 'tarifa', 'arancel', 'customs.*duty', 'desgravação'],
  acesso_mercado: ['market.*access', 'acesso.*mercado', 'liberali', 'national.*treatment'],
};

/**
 * Detecta temas relevantes em um texto
 */
function detectThemes(text: string): string[] {
  const lowerText = text.toLowerCase();
  const detectedThemes: string[] = [];
  
  for (const [theme, patterns] of Object.entries(RELEVANT_THEMES)) {
    const hasPattern = patterns.some(pattern => {
      const regex = new RegExp(pattern, 'i');
      return regex.test(lowerText);
    });
    
    if (hasPattern) {
      detectedThemes.push(theme);
    }
  }
  
  return detectedThemes;
}

/**
 * Extrai texto de um PDF
 */
async function extractPdfText(pdfPath: string): Promise<string> {
  try {
    const { stdout: text } = await execAsync(`pdftotext "${pdfPath}" -`);
    return text;
  } catch (error) {
    console.error(`[PDF] Erro ao extrair texto:`, error);
    return '';
  }
}

/**
 * Divide texto em chunks
 */
function splitIntoChunks(text: string, maxChunkSize: number = 1500): string[] {
  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  
  let currentChunk = '';
  
  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length > maxChunkSize && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = '';
    }
    
    currentChunk += paragraph + '\n\n';
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

/**
 * Mapeia nome do acordo no banco para nome do diretório no filesystem
 */
function getDirectoryName(agreementName: string): string {
  return agreementName.replace(/\s+/g, '_');
}

/**
 * Indexa um documento PDF completo
 */
async function indexPdfDocument(
  pdfPath: string,
  agreement: any,
  fileName: string
): Promise<boolean> {
  try {
    console.log(`[Indexador]   Processando: ${fileName}`);
    
    // Extrair texto
    const text = await extractPdfText(pdfPath);
    
    if (!text || text.length < 200) {
      console.log(`[Indexador]     ✗ Documento muito curto (${text.length} caracteres)`);
      return false;
    }
    
    // Detectar temas
    const themes = detectThemes(text);
    
    if (themes.length === 0) {
      console.log(`[Indexador]     ✗ Nenhum tema relevante detectado`);
      return false;
    }
    
    console.log(`[Indexador]     ✓ ${text.length} caracteres, temas: ${themes.join(', ')}`);
    
    // Criar parent document
    const docTitle = fileName.replace('.pdf', '').replace(/_/g, ' ');
    const parentDoc = await db.createParentDocument({
      parentId: `${agreement.agreementId}_doc_${fileName.replace(/[^a-z0-9]/gi, '_')}`,
      agreementId: agreement.agreementId,
      title: docTitle,
      documentType: 'annex',
      reference: fileName,
      fullText: text,
      tags: themes,
      metadata: {
        fileName,
        themes,
        textLength: text.length,
      },
    });
    
    // Dividir em chunks e criar child documents
    const chunks = splitIntoChunks(text);
    console.log(`[Indexador]     Criando ${chunks.length} chunks...`);
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embedding = await generateEmbedding(chunk);
      
      await db.createChildChunk({
        chunkId: `${parentDoc.parentId}_chunk_${i}`,
        parentId: parentDoc.parentId,
        agreementId: agreement.agreementId,
        chunkText: chunk,
        chunkIndex: i,
        embedding,
      });
    }
    
    console.log(`[Indexador]     ✓ Documento indexado com sucesso`);
    return true;
  } catch (error) {
    console.error(`[Indexador]     ✗ Erro ao indexar documento:`, error);
    return false;
  }
}

/**
 * Indexa documentos PDF de um acordo
 */
async function indexAgreementDocuments(agreementName: string, agreement: any): Promise<number> {
  const dirName = getDirectoryName(agreementName);
  const pdfDir = path.join(AGREEMENTS_DIR, dirName, 'documentos_pdf');
  
  console.log(`\n[Indexador] Processando acordo: ${agreementName}`);
  
  try {
    const files = await fs.readdir(pdfDir);
    const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
    
    if (pdfFiles.length === 0) {
      console.log(`[Indexador] Nenhum PDF encontrado`);
      return 0;
    }
    
    console.log(`[Indexador] Encontrados ${pdfFiles.length} PDFs`);
    
    let indexed = 0;
    
    // Processar PDFs em lotes de 3 para não sobrecarregar
    for (let i = 0; i < pdfFiles.length; i += 3) {
      const batch = pdfFiles.slice(i, i + 3);
      
      for (const file of batch) {
        const success = await indexPdfDocument(
          path.join(pdfDir, file),
          agreement,
          file
        );
        
        if (success) indexed++;
      }
    }
    
    console.log(`[Indexador] ${indexed}/${pdfFiles.length} documentos indexados`);
    return indexed;
  } catch (error) {
    if ((error as any).code === 'ENOENT') {
      console.log(`[Indexador] Diretório de PDFs não encontrado`);
    } else {
      console.error(`[Indexador] Erro ao processar:`, error);
    }
    return 0;
  }
}

/**
 * Indexa documentos de TODOS os acordos
 */
async function indexAllDocuments() {
  console.log('=== INDEXADOR DE DOCUMENTOS PDF ===\n');
  console.log('Indexando documentos técnicos (anexos, regras de origem, etc.)');
  console.log('Mantendo os 29 acordos já indexados intactos\n');
  
  try {
    const agreements = await db.getAllAgreements();
    console.log(`Encontrados ${agreements.length} acordos indexados\n`);
    
    let totalDocuments = 0;
    
    for (const agreement of agreements) {
      const docsIndexed = await indexAgreementDocuments(agreement.name, agreement);
      totalDocuments += docsIndexed;
    }
    
    console.log(`\n=== INDEXAÇÃO CONCLUÍDA ===`);
    console.log(`Total de documentos indexados: ${totalDocuments}`);
    console.log(`Acordos processados: ${agreements.length}/29`);
  } catch (error) {
    console.error('Erro fatal na indexação:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  indexAllDocuments().catch(console.error);
}

export { indexAllDocuments, indexAgreementDocuments };
