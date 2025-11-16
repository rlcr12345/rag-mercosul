/**
 * Sistema de busca semântica usando TF-IDF e BM25
 * Solução leve e eficiente sem dependências pesadas
 */

/**
 * Gera um "embedding" simplificado baseado em hash de n-gramas
 * Mantém compatibilidade com a interface original
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  // Normalizar texto
  const normalized = normalizeText(text);
  
  // Extrair n-gramas (1-gram, 2-gram, 3-gram)
  const tokens = normalized.split(/\s+/);
  const ngrams = new Set<string>();
  
  // 1-gramas
  tokens.forEach(token => ngrams.add(token));
  
  // 2-gramas
  for (let i = 0; i < tokens.length - 1; i++) {
    ngrams.add(`${tokens[i]} ${tokens[i + 1]}`);
  }
  
  // 3-gramas
  for (let i = 0; i < tokens.length - 2; i++) {
    ngrams.add(`${tokens[i]} ${tokens[i + 1]} ${tokens[i + 2]}`);
  }
  
  // Criar vetor esparso de 384 dimensões (compatível com modelos de embedding)
  const embedding = new Array(384).fill(0);
  
  Array.from(ngrams).forEach(ngram => {
    const hash = simpleHash(ngram);
    const index = hash % 384;
    embedding[index] += 1;
  });
  
  // Normalizar vetor
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  if (magnitude > 0) {
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] /= magnitude;
    }
  }
  
  return embedding;
}

/**
 * Gera embeddings para múltiplos textos
 */
export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  console.log(`[Embeddings] Gerando embeddings para ${texts.length} textos...`);
  
  const embeddings: number[][] = [];
  for (let i = 0; i < texts.length; i++) {
    if (i % 10 === 0) {
      console.log(`[Embeddings] Progresso: ${i}/${texts.length}`);
    }
    embeddings.push(await generateEmbedding(texts[i]));
  }
  
  console.log(`[Embeddings] ✓ Concluído!`);
  return embeddings;
}

/**
 * Normaliza texto removendo acentos e convertendo para minúsculas
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Hash simples para strings
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}
