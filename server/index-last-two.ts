import { indexAgreement } from './indexer';
import * as fs from 'fs';

const jsonPath = '/home/ubuntu/acordos_analise_detalhada.json';
const acordos = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

const faltantes = [
  "Mercosul_–_União_Europeia",
  "[ACE_35]_Mercosul_–_Chile"
];

async function main() {
  console.log('\n=== Indexando 2 últimos acordos ===\n');

  for (const acordo of acordos) {
    if (faltantes.includes(acordo.nome)) {
      console.log(`\n>>> Processando: ${acordo.nome}`);
      console.log(`    Metadata nome: ${acordo.metadados?.nome}`);
      try {
        await indexAgreement(acordo);
        console.log(`✓ Sucesso!`);
      } catch (error: any) {
        console.error(`✗ ERRO ao indexar ${acordo.nome}:`);
        console.error(`  Mensagem: ${error.message}`);
        console.error(`  Stack: ${error.stack?.substring(0, 500)}`);
      }
    }
  }

  console.log('\n✓ Processamento concluído!\n');
  process.exit(0);
}

main();
