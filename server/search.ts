/**
 * Sistema de busca semântica sem embeddings
 * Usa TF-IDF e similaridade de keywords para buscar documentos relevantes
 */

import * as db from './db';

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
 * Extrai keywords de um texto
 */
function extractKeywords(text: string): string[] {
  const normalized = normalizeText(text);
  
  // Stopwords em português
  const stopwords = new Set([
    'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas',
    'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
    'por', 'para', 'com', 'sem', 'sob', 'sobre',
    'e', 'ou', 'mas', 'porem', 'contudo', 'todavia',
    'que', 'qual', 'quais', 'quando', 'onde', 'como', 'porque',
    'este', 'esta', 'estes', 'estas', 'esse', 'essa', 'esses', 'essas',
    'aquele', 'aquela', 'aqueles', 'aquelas',
    'seu', 'sua', 'seus', 'suas', 'meu', 'minha', 'meus', 'minhas',
    'ser', 'estar', 'ter', 'haver', 'fazer', 'ir', 'vir', 'dar', 'ver',
    'ao', 'aos', 'pelo', 'pela', 'pelos', 'pelas',
    'num', 'numa', 'nuns', 'numas', 'dum', 'duma', 'duns', 'dumas'
  ]);
  
  const words = normalized.split(/\s+/);
  return words.filter(word => word.length > 2 && !stopwords.has(word));
}

/**
 * Calcula score de similaridade entre query e documento baseado em keywords
 */
function calculateKeywordSimilarity(queryKeywords: string[], docText: string): number {
  const docKeywords = new Set(extractKeywords(docText));
  
  if (docKeywords.size === 0) return 0;
  
  let matches = 0;
  let totalWeight = 0;
  
  for (const keyword of queryKeywords) {
    // Peso maior para matches exatos
    if (docKeywords.has(keyword)) {
      matches += 2;
      totalWeight += 2;
    } else {
      // Busca matches parciais
      for (const docKeyword of Array.from(docKeywords)) {
        if (docKeyword.includes(keyword) || keyword.includes(docKeyword)) {
          matches += 1;
          totalWeight += 1;
          break;
        }
      }
      totalWeight += 2;
    }
  }
  
  return totalWeight > 0 ? matches / totalWeight : 0;
}

/**
 * Busca documentos relevantes usando keywords
 */
export async function searchRelevantDocuments(
  query: string,
  agreementIds?: string[],
  limit: number = 10
): Promise<Array<{ parentDoc: any; score: number }>> {
  // Extrair keywords da query
  const queryKeywords = extractKeywords(query);
  
  if (queryKeywords.length === 0) {
    return [];
  }
  
  // Buscar todos os parent documents (com filtro opcional de acordos)
  const allAgreements = await db.getAllAgreements();
  const targetAgreements = agreementIds && agreementIds.length > 0
    ? allAgreements.filter(a => agreementIds.includes(a.agreementId))
    : allAgreements;
  
  const allDocs: any[] = [];
  
  for (const agreement of targetAgreements) {
    const docs = await db.getParentDocumentsByAgreement(agreement.agreementId);
    allDocs.push(...docs);
  }
  
  // Calcular score de similaridade para cada documento
  const scoredDocs = allDocs.map(doc => ({
    parentDoc: doc,
    score: calculateKeywordSimilarity(queryKeywords, doc.fullText || '')
  }));
  
  // Ordenar por score e retornar top N
  return scoredDocs
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Busca documentos que mencionam termos específicos
 */
export async function searchByTerms(
  terms: string[],
  agreementIds?: string[],
  limit: number = 10
): Promise<any[]> {
  const normalizedTerms = terms.map(t => normalizeText(t));
  
  const allAgreements = await db.getAllAgreements();
  const targetAgreements = agreementIds && agreementIds.length > 0
    ? allAgreements.filter(a => agreementIds.includes(a.agreementId))
    : allAgreements;
  
  const allDocs: any[] = [];
  
  for (const agreement of targetAgreements) {
    const docs = await db.getParentDocumentsByAgreement(agreement.agreementId);
    allDocs.push(...docs);
  }
  
  // Filtrar documentos que contêm os termos
  const matchingDocs = allDocs.filter(doc => {
    const normalizedText = normalizeText(doc.fullText || '');
    return normalizedTerms.some(term => normalizedText.includes(term));
  });
  
  return matchingDocs.slice(0, limit);
}
