import { indexAgreement } from './indexer';
import * as fs from 'fs';

const jsonPath = '/home/ubuntu/acordos_analise_detalhada.json';
const acordos = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

async function main() {
  const acordo = acordos[14]; // Mercosul-UE
  
  console.log('\n=== Indexando acordo na posição 14 ===');
  console.log(`Nome: ${acordo.nome}`);
  console.log(`Meta: ${acordo.metadados?.nome}\n`);
  
  try {
    await indexAgreement(acordo);
    console.log('\n✓ Indexação concluída com sucesso!\n');
  } catch (error: any) {
    console.error('\n✗ ERRO na indexação:');
    console.error(`Mensagem: ${error.message}`);
    console.error(`Stack:\n${error.stack}`);
  }
  
  process.exit(0);
}

main();
