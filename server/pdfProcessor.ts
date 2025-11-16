import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Padrões para detectar capítulos em textos de acordos comerciais
 */
const CHAPTER_PATTERNS = [
  // Português
  /^CAP[ÍI]TULO\s+([IVXLCDM]+|\d+)[:\s\-]+(.+)$/im,
  /^T[ÍI]TULO\s+([IVXLCDM]+|\d+)[:\s\-]+(.+)$/im,
  /^ANEXO\s+([IVXLCDM]+|\d+|[A-Z])[:\s\-]+(.+)$/im,
  /^ARTIGO\s+(\d+)[:\s\-]+(.+)$/im,
  
  // Espanhol
  /^CAP[ÍI]TULO\s+([IVXLCDM]+|\d+)[:\s\-]+(.+)$/im,
  /^T[ÍI]TULO\s+([IVXLCDM]+|\d+)[:\s\-]+(.+)$/im,
  /^ANEXO\s+([IVXLCDM]+|\d+|[A-Z])[:\s\-]+(.+)$/im,
  /^ART[ÍI]CULO\s+(\d+)[:\s\-]+(.+)$/im,
  
  // Inglês
  /^CHAPTER\s+([IVXLCDM]+|\d+)[:\s\-]+(.+)$/im,
  /^TITLE\s+([IVXLCDM]+|\d+)[:\s\-]+(.+)$/im,
  /^ANNEX\s+([IVXLCDM]+|\d+|[A-Z])[:\s\-]+(.+)$/im,
  /^ARTICLE\s+(\d+)[:\s\-]+(.+)$/im,
];

/**
 * Temas-chave para identificar capítulos relevantes
 */
const RELEVANT_THEMES = {
  salvaguardas: [
    'salvaguarda', 'salvaguardia', 'safeguard',
    'medida de emergência', 'medida de emergencia', 'emergency measure',
    'proteção temporária', 'protección temporal', 'temporary protection'
  ],
  quotas: [
    'quota', 'cuota', 'contingente', 'trq',
    'quota tarifária', 'cuota arancelaria', 'tariff quota'
  ],
  origem: [
    'origem', 'origen', 'origin',
    'regra de origem', 'regla de origen', 'rule of origin',
    'certificado', 'certificate'
  ],
  sanitaria: [
    'sanitária', 'sanitaria', 'sanitary',
    'fitossanitária', 'fitosanitaria', 'phytosanitary',
    'sps', 'saúde', 'salud', 'health'
  ],
  barreira_tecnica: [
    'barreira técnica', 'barrera técnica', 'technical barrier',
    'tbt', 'regulamento técnico', 'reglamento técnico', 'technical regulation',
    'norma técnica', 'technical standard'
  ],
  propriedade_intelectual: [
    'propriedade intelectual', 'propiedad intelectual', 'intellectual property',
    'direito autoral', 'derecho de autor', 'copyright',
    'patente', 'patent', 'marca', 'trademark', 'trips'
  ],
  servicos: [
    'serviço', 'servicio', 'service',
    'comércio de serviços', 'comercio de servicios', 'trade in services'
  ],
  investimento: [
    'investimento', 'inversión', 'investment',
    'investidor', 'inversionista', 'investor'
  ],
  compras_publicas: [
    'compra governamental', 'compra gubernamental', 'government procurement',
    'compra pública', 'public procurement', 'licitação', 'licitación', 'tender'
  ],
  controversia: [
    'controvérsia', 'controversia', 'dispute',
    'solução de controvérsias', 'solución de controversias', 'dispute settlement',
    'arbitragem', 'arbitraje', 'arbitration'
  ],
  tarifa: [
    'tarifa', 'arancel', 'tariff',
    'imposto de importação', 'impuesto de importación', 'import duty',
    'direito aduaneiro', 'derecho aduanero', 'customs duty',
    'desgravação', 'desgravación', 'tariff reduction'
  ],
  acesso_mercado: [
    'acesso a mercado', 'acceso a mercado', 'market access',
    'liberalização', 'liberalización', 'liberalization',
    'tratamento nacional', 'national treatment'
  ],
};

export interface Chapter {
  number: string;
  title: string;
  content: string;
  themes: string[];
  startPage?: number;
  endPage?: number;
}

/**
 * Extrai texto de um arquivo PDF
 */
export async function extractPdfText(pdfPath: string): Promise<{ text: string; numPages: number }> {
  try {
    // Usar pdftotext (poppler-utils) para extrair texto
    const { stdout: text } = await execAsync(`pdftotext "${pdfPath}" -`);
    
    // Contar páginas usando pdfinfo
    const { stdout: info } = await execAsync(`pdfinfo "${pdfPath}"`);
    const pagesMatch = info.match(/Pages:\s+(\d+)/);
    const numPages = pagesMatch ? parseInt(pagesMatch[1]) : 0;
    
    return {
      text,
      numPages
    };
  } catch (error) {
    console.error(`[PDF] Erro ao extrair texto de ${pdfPath}:`, error);
    throw error;
  }
}

/**
 * Detecta temas relevantes em um texto
 */
function detectThemes(text: string): string[] {
  const lowerText = text.toLowerCase();
  const detectedThemes: string[] = [];
  
  for (const [theme, keywords] of Object.entries(RELEVANT_THEMES)) {
    const hasKeyword = keywords.some(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
    
    if (hasKeyword) {
      detectedThemes.push(theme);
    }
  }
  
  return detectedThemes;
}

/**
 * Divide texto em capítulos baseado em padrões
 */
export function extractChapters(text: string): Chapter[] {
  const chapters: Chapter[] = [];
  const lines = text.split('\n');
  
  let currentChapter: Chapter | null = null;
  let currentContent: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Tentar detectar início de capítulo
    let isChapterStart = false;
    for (const pattern of CHAPTER_PATTERNS) {
      const match = line.match(pattern);
      if (match) {
        // Salvar capítulo anterior
        if (currentChapter) {
          currentChapter.content = currentContent.join('\n').trim();
          currentChapter.themes = detectThemes(currentChapter.content);
          
          // Só adicionar se tiver conteúdo relevante (mais de 100 caracteres)
          if (currentChapter.content.length > 100) {
            chapters.push(currentChapter);
          }
        }
        
        // Iniciar novo capítulo
        currentChapter = {
          number: match[1],
          title: match[2]?.trim() || '',
          content: '',
          themes: [],
        };
        currentContent = [];
        isChapterStart = true;
        break;
      }
    }
    
    // Adicionar linha ao conteúdo do capítulo atual
    if (!isChapterStart && currentChapter && line) {
      currentContent.push(line);
    }
  }
  
  // Salvar último capítulo
  if (currentChapter) {
    currentChapter.content = currentContent.join('\n').trim();
    currentChapter.themes = detectThemes(currentChapter.content);
    
    if (currentChapter.content.length > 100) {
      chapters.push(currentChapter);
    }
  }
  
  return chapters;
}

/**
 * Processa um PDF e extrai capítulos relevantes
 */
export async function processPdf(pdfPath: string): Promise<Chapter[]> {
  console.log(`[PDF] Processando: ${path.basename(pdfPath)}`);
  
  try {
    const { text, numPages } = await extractPdfText(pdfPath);
    console.log(`[PDF] Extraídas ${numPages} páginas, ${text.length} caracteres`);
    
    const chapters = extractChapters(text);
    console.log(`[PDF] Detectados ${chapters.length} capítulos`);
    
    // Filtrar apenas capítulos com temas relevantes
    const relevantChapters = chapters.filter(ch => ch.themes.length > 0);
    console.log(`[PDF] ${relevantChapters.length} capítulos com temas relevantes`);
    
    return relevantChapters;
  } catch (error) {
    console.error(`[PDF] Erro ao processar ${pdfPath}:`, error);
    return [];
  }
}

/**
 * Processa todos os PDFs de um diretório de acordo
 */
export async function processAgreementPdfs(agreementDir: string): Promise<Chapter[]> {
  const pdfDir = path.join(agreementDir, 'documentos_pdf');
  
  try {
    const files = await fs.readdir(pdfDir);
    const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
    
    console.log(`[PDF] Encontrados ${pdfFiles.length} PDFs em ${path.basename(agreementDir)}`);
    
    const allChapters: Chapter[] = [];
    
    // Processar PDFs em lotes de 5 para não sobrecarregar
    for (let i = 0; i < pdfFiles.length; i += 5) {
      const batch = pdfFiles.slice(i, i + 5);
      const batchPromises = batch.map(file => 
        processPdf(path.join(pdfDir, file))
      );
      
      const batchResults = await Promise.all(batchPromises);
      batchResults.forEach(chapters => allChapters.push(...chapters));
    }
    
    return allChapters;
  } catch (error) {
    console.error(`[PDF] Erro ao processar PDFs de ${agreementDir}:`, error);
    return [];
  }
}
