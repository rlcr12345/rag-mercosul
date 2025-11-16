import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { generateEmbedding } from "./embeddings";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Acordos
  agreements: router({
    list: publicProcedure.query(async () => {
      return await db.getAllAgreements();
    }),

    getById: publicProcedure
      .input(z.object({ agreementId: z.string() }))
      .query(async ({ input }) => {
        return await db.getAgreementByAgreementId(input.agreementId);
      }),

    create: protectedProcedure
      .input(z.object({
        agreementId: z.string(),
        name: z.string(),
        url: z.string().optional(),
        language: z.string().optional(),
        status: z.string().optional(),
        agreementType: z.string().optional(),
        signatureDate: z.string().optional(),
        entryIntoForceDate: z.string().optional(),
        themes: z.array(z.string()).optional(),
        metadata: z.record(z.string(), z.any()).optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createAgreement(input);
      }),
  }),

  // Documentos Parent
  parentDocuments: router({
    getByAgreement: publicProcedure
      .input(z.object({ agreementId: z.string() }))
      .query(async ({ input }) => {
        return await db.getParentDocumentsByAgreement(input.agreementId);
      }),

    getByParentId: publicProcedure
      .input(z.object({ parentId: z.string() }))
      .query(async ({ input }) => {
        return await db.getParentDocumentByParentId(input.parentId);
      }),
  }),

  // Sistema RAG - Consultas
  rag: router({
    query: publicProcedure
      .input(z.object({
        query: z.string(),
        agreementIds: z.array(z.string()).optional(),
        limit: z.number().optional().default(5),
      }))
      .mutation(async ({ input, ctx }) => {
        console.log('[RAG Query] Iniciando consulta...');
        console.log('[RAG Query] Input:', JSON.stringify(input));
        console.log('[RAG Query] User:', ctx.user ? `ID ${ctx.user.id}` : 'Anônimo');
        
        let { query, agreementIds, limit } = input;
        
        // Detectar perguntas amplas sobre todos os acordos
        const isWideQuery = /\b(todos|todas|geral|gerais|lista|liste|resuma|resumo|overview|cada acordo)\b/i.test(query);
        
        let parentDocs: any[] = [];
        let agreementsData: any[] = [];
        
        // BUSCA HÍBRIDA: SEMPRE buscar em TODOS os acordos primeiro
        console.log('[RAG] Buscando em TODOS os 29 acordos (busca híbrida)');
        
        // Expandir query com sinônimos
        const { expandQuery } = await import('./synonyms');
        const expandedQueries = expandQuery(query);
        console.log(`[RAG] Query expandida para ${expandedQueries.length} variações:`, expandedQueries.slice(0, 3));
          agreementsData = await db.getAllAgreements();
          
          // Buscar documentos de informações gerais de cada acordo
          for (const agreement of agreementsData) {
            const docs = await db.getParentDocumentsByAgreement(agreement.agreementId);
            // Pegar apenas o documento de informações gerais (general ou que tenha 'informacoes' na referência)
            const infoDoc = docs.find(d => d.documentType === 'general' || d.reference?.includes('informacoes'));
            if (infoDoc) {
              parentDocs.push(infoDoc);
            }
          }
          
          console.log(`[RAG] Encontrados ${agreementsData.length} acordos e ${parentDocs.length} documentos de informações`);
        
        // Usar busca semântica multilíngue para ranquear por relevância
        if (false) { // Desabilitado temporariamente
          // Para perguntas específicas, usar busca multilíngue por embeddings
          console.log('[RAG] Pergunta específica - usando busca semântica multilíngue');
          
          // Importar helper de tradução
          const { translateQuery } = await import('./translate');
          
          // 1. Expandir e traduzir query para PT, ES, EN
          const queries = await translateQuery(expandedQueries[0] || query);
          console.log('[RAG] Queries traduzidas:', queries);
          
          // 2. Gerar embeddings para as 3 versões
          const embeddings = await Promise.all(queries.map(q => generateEmbedding(q)));
          
          // 3. Buscar chunks similares para cada embedding (aumentar limit para garantir cobertura)
          const searchLimit = Math.max(limit * 3, 15); // Mínimo 15 para cobrir mais acordos
          const allChunks = await Promise.all(
            embeddings.map(emb => db.searchSimilarChunks(emb, agreementIds, searchLimit))
          );
          
          // 4. Consolidar resultados removendo duplicatas
          const chunkMap = new Map();
          for (const chunks of allChunks) {
            for (const chunk of chunks) {
              if (!chunkMap.has(chunk.chunkId) || chunk.similarity > chunkMap.get(chunk.chunkId).similarity) {
                chunkMap.set(chunk.chunkId, chunk);
              }
            }
          }
          
          // 5. Ordenar por similaridade e pegar os top resultados
          const similarChunks = Array.from(chunkMap.values())
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, searchLimit);
          
          console.log(`[RAG] Encontrados ${similarChunks.length} chunks únicos após busca multilíngue`);

          // 3. Recuperar parent documents
          const parentIds = Array.from(new Set(similarChunks.map(c => c.parentId)));
          parentDocs = await Promise.all(
            parentIds.map(id => db.getParentDocumentByParentId(id))
          );

          // 4. Recuperar informações dos acordos
          const agreementIdsFromChunks = Array.from(new Set(similarChunks.map(c => c.agreementId)));
          agreementsData = await Promise.all(
            agreementIdsFromChunks.map(id => db.getAgreementByAgreementId(id))
          );
        }

        // 5. Construir contexto para LLM
        const context = parentDocs
          .filter(doc => doc !== undefined)
          .map(doc => {
            const agreement = agreementsData.find(a => a?.agreementId === doc!.agreementId);
            return `
[Acordo: ${agreement?.name || doc!.agreementId}]
[${doc!.documentType}: ${doc!.reference || 'N/D'}]
[Título: ${doc!.title || 'N/D'}]

${doc!.fullText}

---
`;
          })
          .join('\n');

        // 6. Gerar resposta com LLM
        const systemPrompt = `Você é um sistema de consulta RAG especializado em acordos comerciais do MERCOSUL.

Esta é uma base de dados AUTO-CONTIDA com informações completas sobre acordos do MERCOSUL.
Os documentos fornecidos abaixo representam TODA a informação relevante disponível na base para esta consulta.

REGRAS IMPORTANTES:
1. Responda com base EXCLUSIVAMENTE nos documentos fornecidos abaixo
2. SEMPRE cite a origem (acordo, capítulo, artigo) de cada informação
3. Se a pergunta solicitar informações sobre "todos os acordos" ou "informações gerais", forneça um resumo estruturado de TODOS os documentos disponíveis
4. Mantenha rigor jurídico e precisão técnica
5. Use linguagem clara, objetiva e profissional
6. Para comparações, apresente tabelas estruturadas
7. Cite trechos relevantes quando apropriado
8. NÃO use assinaturas como "especialista" ou "atenciosamente" - responda diretamente

Documentos da base de dados:
${context}`;

        const llmResponse = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: query }
          ],
        });

        const responseText = typeof llmResponse.choices[0].message.content === 'string' 
          ? llmResponse.choices[0].message.content 
          : JSON.stringify(llmResponse.choices[0].message.content);

        // 7. Salvar consulta no histórico (apenas se usuário estiver logado)
        let savedQuery: any = null;
        if (ctx.user?.id) {
          savedQuery = await db.createQuery({
            userId: ctx.user.id,
            queryText: query,
            agreementsFilter: agreementIds,
            responseText: responseText,
            sourcesUsed: parentDocs.filter(d => d !== undefined).map(doc => ({
              agreementId: doc!.agreementId,
              parentId: doc!.parentId,
              reference: doc!.reference,
              title: doc!.title,
              documentType: doc!.documentType,
            })),
          });
        }

        return {
          queryId: savedQuery?.id || null,
          response: responseText,
          sources: parentDocs.filter(d => d !== undefined).map(doc => {
            const agreement = agreementsData.find(a => a?.agreementId === doc!.agreementId);
            return {
              agreementName: agreement?.name || doc!.agreementId,
              agreementId: doc!.agreementId,
              documentType: doc!.documentType,
              reference: doc!.reference,
              title: doc!.title,
              parentId: doc!.parentId,
            };
          }),
          similarityScores: isWideQuery ? [] : (await db.searchSimilarChunks(
            await generateEmbedding(query),
            agreementIds,
            limit
          )).map((c: any) => ({
            chunkId: c.chunkId,
            similarity: c.similarity,
          })),
        };
      }),

    // Histórico de consultas do usuário
    history: protectedProcedure
      .input(z.object({ limit: z.number().optional().default(50) }))
      .query(async ({ input, ctx }) => {
        return await db.getQueriesByUser(ctx.user.id, input.limit);
      }),

    // Feedback sobre resposta
    feedback: protectedProcedure
      .input(z.object({
        queryId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateQueryFeedback(input.queryId, input.rating, input.comment);
        return { success: true };
      }),
  }),

  // Estatísticas
  stats: router({
    overview: publicProcedure.query(async () => {
      const agreements = await db.getAllAgreements();
      
      return {
        totalAgreements: agreements.length,
        agreementsByStatus: agreements.reduce((acc, a) => {
          const status = a.status || 'N/D';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        agreementsByType: agreements.reduce((acc, a) => {
          const type = a.agreementType || 'N/D';
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
