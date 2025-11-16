import { indexAgreement } from './indexer';
import * as fs from 'fs';

const jsonPath = '/home/ubuntu/acordos_analise_detalhada.json';
const acordos = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

const faltantes = [
  "Mercosul_–_Singapura",
  "Mercosul_–_União_Europeia",
  "[ACE_02]_Brasil_–_Uruguai",
  "[ACE_18]_Mercosul",
  "[ACE_35]_Mercosul_–_Chile"
];

async function main() {
  console.log('\n=== Indexando 5 acordos faltantes ===\n');

  for (const acordo of acordos) {
    if (faltantes.includes(acordo.nome)) {
      try {
        await indexAgreement(acordo);
      } catch (error: any) {
        console.error(`Erro ao indexar ${acordo.nome}:`, error.message);
      }
    }
  }

  console.log('\n✓ Indexação dos acordos faltantes concluída!\n');
  process.exit(0);
}

main();
