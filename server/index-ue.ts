import { indexAgreement } from './indexer';
import * as fs from 'fs';

const jsonPath = '/home/ubuntu/acordos_analise_detalhada.json';
const acordos = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

async function main() {
  console.log('\n=== Indexando Mercosul-União Europeia ===\n');

  for (const acordo of acordos) {
    const nome = acordo.nome || '';
    if (nome.includes('União') && nome.includes('Europeia')) {
      console.log(`\n>>> Processando: ${acordo.nome}`);
      console.log(`    Metadata: ${JSON.stringify(acordo.metadados)}`);
      try {
        await indexAgreement(acordo);
        console.log(`✓ Sucesso!`);
      } catch (error: any) {
        console.error(`✗ ERRO:`);
        console.error(error);
      }
    }
  }

  console.log('\n✓ Concluído!\n');
  process.exit(0);
}

main();
