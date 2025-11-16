import { processPdf } from './pdfProcessor';

const testPdfPath = '/home/ubuntu/upload/IA Acordos/Mercosul_–_EFTA/documentos_pdf/49-efta-mercosur-record-of-understanding-on-tsd-25-906-formatted.pdf';

async function test() {
  console.log('Testando processamento de PDF...\n');
  
  const chapters = await processPdf(testPdfPath);
  
  console.log(`\n=== RESULTADO ===`);
  console.log(`Total de capítulos relevantes: ${chapters.length}\n`);
  
  chapters.forEach((ch, idx) => {
    console.log(`${idx + 1}. Capítulo ${ch.number}: ${ch.title}`);
    console.log(`   Temas: ${ch.themes.join(', ')}`);
    console.log(`   Conteúdo: ${ch.content.substring(0, 150)}...`);
    console.log('');
  });
}

test().catch(console.error);
