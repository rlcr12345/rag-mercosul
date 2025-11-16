import { getDb } from './db';
import { agreements, parentDocuments } from '../drizzle/schema';

async function checkIndexing() {
  const db = await getDb();
  if (!db) {
    console.log('❌ Database not available');
    return;
  }

  console.log('\n=== VERIFICAÇÃO DA INDEXAÇÃO ===\n');

  const allAgreements = await db.select().from(agreements);
  console.log(`📊 Total de acordos na tabela: ${allAgreements.length}`);

  const allParents = await db.select().from(parentDocuments);
  console.log(`📄 Total de parent documents: ${allParents.length}`);

  // Agrupar por acordo
  const byAgreement: Record<string, any[]> = {};
  allParents.forEach(p => {
    if (!byAgreement[p.agreementId]) {
      byAgreement[p.agreementId] = [];
    }
    byAgreement[p.agreementId].push(p);
  });

  console.log(`\n📋 Acordos com documentos indexados: ${Object.keys(byAgreement).length}\n`);

  Object.keys(byAgreement).sort().forEach(agreementId => {
    const docs = byAgreement[agreementId];
    const generalDocs = docs.filter(d => d.documentType === 'general');
    console.log(`  ${agreementId}: ${docs.length} docs (${generalDocs.length} general)`);
  });

  if (allAgreements.length > Object.keys(byAgreement).length) {
    console.log(`\n⚠️  PROBLEMA: ${allAgreements.length - Object.keys(byAgreement).length} acordos SEM documentos indexados!`);
    
    const indexedIds = new Set(Object.keys(byAgreement));
    const missingAgreements = allAgreements.filter(a => !indexedIds.has(a.agreementId));
    console.log('\nAcordos sem documentos:');
    missingAgreements.forEach(a => console.log(`  - ${a.agreementId}: ${a.name}`));
  }
  
  process.exit(0);
}

checkIndexing();
