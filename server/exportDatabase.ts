import { getDb } from './db';
import { agreements, parentDocuments, childChunks } from '../drizzle/schema';
import * as fs from 'fs';

async function exportDatabase() {
  console.log("Exportando banco de dados...");
  
  const db = await getDb();
  if (!db) {
    console.error("Não foi possível conectar ao banco de dados");
    process.exit(1);
  }
  
  // Exportar acordos
  const agreementsData = await db.select().from(agreements);
  console.log(`Exportados ${agreementsData.length} acordos`);
  
  // Exportar parent documents
  const documentsData = await db.select().from(parentDocuments);
  console.log(`Exportados ${documentsData.length} parent documents`);
  
  // Exportar child chunks
  const chunksData = await db.select().from(childChunks);
  console.log(`Exportados ${chunksData.length} child chunks`);
  
  const exportData = {
    agreements: agreementsData,
    parentDocuments: documentsData,
    childChunks: chunksData,
    exportedAt: new Date().toISOString(),
    stats: {
      agreements: agreementsData.length,
      parentDocuments: documentsData.length,
      childChunks: chunksData.length
    }
  };
  
  fs.writeFileSync('/tmp/deploy-package/database-export.json', JSON.stringify(exportData, null, 2));
  console.log("Exportação concluída!");
  const sizeMB = (fs.statSync('/tmp/deploy-package/database-export.json').size / 1024 / 1024).toFixed(2);
  console.log(`Tamanho do arquivo: ${sizeMB} MB`);
  process.exit(0);
}

exportDatabase().catch((err) => {
  console.error("Erro na exportação:", err);
  process.exit(1);
});
