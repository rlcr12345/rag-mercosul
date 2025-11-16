import { invokeLLM } from "./_core/llm";

/**
 * Traduz uma query para português, espanhol e inglês
 * Retorna array com as 3 versões da query
 */
export async function translateQuery(query: string): Promise<string[]> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "Você é um tradutor especializado. Traduza a pergunta fornecida para português, espanhol e inglês, mantendo o significado exato e termos técnicos de comércio internacional."
        },
        {
          role: "user",
          content: `Traduza esta pergunta para português (PT), espanhol (ES) e inglês (EN):\n\n"${query}"\n\nRetorne APENAS um JSON com este formato exato:\n{"pt": "tradução em português", "es": "traducción en español", "en": "translation in English"}`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "translations",
          strict: true,
          schema: {
            type: "object",
            properties: {
              pt: { type: "string", description: "Tradução em português" },
              es: { type: "string", description: "Traducción en español" },
              en: { type: "string", description: "Translation in English" }
            },
            required: ["pt", "es", "en"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      console.warn('[Translate] LLM retornou resposta vazia, usando query original');
      return [query, query, query];
    }

    const translations = JSON.parse(content);
    return [translations.pt, translations.es, translations.en];
  } catch (error) {
    console.error('[Translate] Erro ao traduzir query:', error);
    // Em caso de erro, retornar query original 3 vezes
    return [query, query, query];
  }
}
