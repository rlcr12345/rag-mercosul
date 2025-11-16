/**
 * Script para indexação inicial dos acordos comerciais
 * Processa os dados JSON e popula o banco de dados
 */

import * as fs from 'fs';
import * as path from 'path';
import * as db from './db';
import { generateEmbeddingsBatch } from './embeddings';

interface AcordoAnalise {
  nome: string;
  metadados: {
    nome: string;
    url: string;
    total_documentos: number;
  };
  informacoes_gerais: {
    data_assinatura?: string;
    data_entrada_vigor?: string;
    status?: string;
    tipo?: string;
    temas_principais?: string[];
  };
  caracteristicas_tailor_made: Record<string, any>;
  documentos_disponiveis: {
    total_pdfs: number;
    lista_pdfs: string[];
  };
}

/**
 * Divide texto em chunks preservando semântica
 */
function splitIntoChunks(text: string, maxChunkSize: number = 1000): string[] {
  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  
  let currentChunk = '';
  
  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length > maxChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = paragraph;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

/**
 * Indexa um acordo no banco de dados
 */
export async function indexAgreement(acordoData: AcordoAnalise): Promise<void> {
  const agreementId = acordoData.nome;
  
  console.log(`Indexando acordo: ${acordoData.metadados.nome}`);
  
  // 1. Criar ou atualizar acordo
  const existingAgreement = await db.getAgreementByAgreementId(agreementId);
  
  if (!existingAgreement) {
    await db.createAgreement({
      agreementId,
      name: acordoData.metadados.nome,
      url: acordoData.metadados.url,
      language: 'pt',
      status: acordoData.informacoes_gerais.status,
      agreementType: acordoData.informacoes_gerais.tipo,
      signatureDate: acordoData.informacoes_gerais.data_assinatura,
      entryIntoForceDate: acordoData.informacoes_gerais.data_entrada_vigor,
      themes: acordoData.informacoes_gerais.temas_principais || [],
      metadata: {
        caracteristicas: acordoData.caracteristicas_tailor_made,
        total_documentos: acordoData.metadados.total_documentos,
        total_pdfs: acordoData.documentos_disponiveis.total_pdfs,
      },
    });
  }
  
  // 2. Processar arquivo informacoes.md se existir
  const dataSourcePath = path.join('/home/ubuntu/upload', 'IA Acordos', acordoData.nome);
  const informacoesPath = path.join(dataSourcePath, 'informacoes.md');
  
  if (fs.existsSync(informacoesPath)) {
    const content = fs.readFileSync(informacoesPath, 'utf-8');
    
    // Criar parent document para informações gerais
    const parentId = `${agreementId}_info_general`;
    
    const existingParent = await db.getParentDocumentByParentId(parentId);
    
    if (!existingParent) {
      const parent = await db.createParentDocument({
        parentId,
        agreementId,
        documentType: 'general',
        reference: 'Informações Gerais',
        title: `Informações Gerais - ${acordoData.metadados.nome}`,
        fullText: content,
        tags: acordoData.informacoes_gerais.temas_principais || [],
        metadata: {},
      });
      
      // 3. Criar child chunks
      const chunks = splitIntoChunks(content, 800);
      
      if (chunks.length > 0) {
        console.log(`  Gerando embeddings para ${chunks.length} chunks...`);
        const embeddings = await generateEmbeddingsBatch(chunks);
        
        const childChunks = chunks.map((chunkText, index) => ({
          chunkId: `${parentId}_chunk_${index}`,
          parentId,
          agreementId,
          chunkText,
          chunkIndex: index,
          embedding: embeddings[index],
          metadata: {},
        }));
        
        await db.batchCreateChildChunks(childChunks);
        console.log(`  ✓ ${chunks.length} chunks indexados`);
      }
    }
  }
}

/**
 * Indexa todos os acordos do arquivo JSON
 */
export async function indexAllAgreements(): Promise<void> {
  const jsonPath = '/home/ubuntu/acordos_analise_detalhada.json';
  
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Arquivo não encontrado: ${jsonPath}`);
  }
  
  const acordos: AcordoAnalise[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  
  console.log(`\nIniciando indexação de ${acordos.length} acordos...\n`);
  
  for (const acordo of acordos) {
    try {
      await indexAgreement(acordo);
    } catch (error) {
      console.error(`Erro ao indexar ${acordo.nome}:`, error);
    }
  }
  
  console.log('\n✓ Indexação concluída!\n');
}

// Executar se chamado diretamente
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  indexAllAgreements()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Erro fatal:', error);
      process.exit(1);
    });
}
