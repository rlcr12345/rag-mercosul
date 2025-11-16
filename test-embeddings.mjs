import { pipeline, env } from '@xenova/transformers';

env.cacheDir = '/home/ubuntu/.cache/transformers';

console.log('Testando embeddings locais...\n');

try {
  console.log('Carregando modelo...');
  const pipe = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small');
  
  console.log('Gerando embedding...');
  const output = await pipe('query: teste', {
    pooling: 'mean',
    normalize: true,
  });
  
  const embedding = Array.from(output.data);
  console.log(`✓ Sucesso! Dimensão: ${embedding.length}`);
  console.log(`Primeiros valores: [${embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
} catch (error) {
  console.error('✗ Erro:', error.message);
}
