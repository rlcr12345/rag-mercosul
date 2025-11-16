import fs from 'fs/promises';
import path from 'path';
import { processAgreementPdfs, type Chapter } from './pdfProcessor';
import { generateEmbedding } from './embeddings';
import * as db from './db';

const AGREEMENTS_DIR = '/home/ubuntu/upload/IA Acordos';

/**
 * Mapeia nome do acordo no banco para nome do diretório no filesystem
 */
function getDirectoryName(agreementName: string): string {
  // Substituir espaços por underscores e normalizar caracteres especiais
  return agreementName
    .replace(/\s+/g, '_')
    .replace(/[\[\]]/g, match => match); // Manter colchetes
}

/**
 * Indexa capítulos de PDFs de um acordo
 */
async function indexAgreementChapters(agreementName: string, agreement: any) {
  const dirName = getDirectoryName(agreementName);
  const agreementDir = path.join(AGREEMENTS_DIR, dirName);
  
  console.log(`\n[Indexador] Processando acordo: ${agreementName}`);
  
  try {
    // Processar todos os PDFs do acordo
    const chapters = await processAgreementPdfs(agreementDir);
    
    if (chapters.length === 0) {
      console.log(`[Indexador] Nenhum capítulo relevante encontrado`);
      return 0;
    }
    
    console.log(`[Indexador] ${chapters.length} capítulos relevantes encontrados`);
    
    // Indexar cada capítulo
    let indexed = 0;
    for (const chapter of chapters) {
      try {
        // Criar título do documento
        const docTitle = `Capítulo ${chapter.number}: ${chapter.title}`;
        
        // Criar parent document
        const parentDoc = await db.createParentDocument({
          parentId: `${agreement.agreementId}_chapter_${chapter.number}`,
          agreementId: agreement.agreementId,
          title: docTitle,
          documentType: 'chapter',
          fullText: chapter.content,
          metadata: {
            chapterNumber: chapter.number,
            themes: chapter.themes,
          },
        });
        
        // Dividir conteúdo em chunks (máximo 1000 caracteres)
        const chunks = splitIntoChunks(chapter.content, 1000);
        
        // Gerar embeddings e criar child chunks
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
        
        indexed++;
        console.log(`[Indexador]   ✓ ${docTitle} (${chunks.length} chunks)`);
      } catch (error) {
        console.error(`[Indexador]   ✗ Erro ao indexar capítulo ${chapter.number}:`, error);
      }
    }
    
    console.log(`[Indexador] ${indexed}/${chapters.length} capítulos indexados com sucesso`);
    return indexed;
  } catch (error) {
    console.error(`[Indexador] Erro ao processar ${agreementName}:`, error);
    return 0;
  }
}

/**
 * Divide texto em chunks
 */
function splitIntoChunks(text: string, maxChunkSize: number): string[] {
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
 * Indexa capítulos de TODOS os acordos
 */
async function indexAllChapters() {
  console.log('=== INDEXADOR DE CAPÍTULOS DE PDFs ===\n');
  console.log('Mantendo os 29 acordos já indexados intactos');
  console.log('Adicionando capítulos como parent documents complementares\n');
  
  try {
    // Buscar todos os acordos já indexados
    const agreements = await db.getAllAgreements();
    console.log(`Encontrados ${agreements.length} acordos indexados\n`);
    
    let totalChapters = 0;
    
    // Processar cada acordo
    for (const agreement of agreements) {
      const chaptersIndexed = await indexAgreementChapters(agreement.name, agreement);
      totalChapters += chaptersIndexed;
    }
    
    console.log(`\n=== INDEXAÇÃO CONCLUÍDA ===`);
    console.log(`Total de capítulos indexados: ${totalChapters}`);
    console.log(`Acordos processados: ${agreements.length}/29`);
  } catch (error) {
    console.error('Erro fatal na indexação:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  indexAllChapters().catch(console.error);
}

export { indexAllChapters, indexAgreementChapters };
