import { getDb } from "./db";
import { agreements, parentDocuments } from "../drizzle/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Temas-chave para indexação
 * Cada tema tem palavras-chave em PT, ES e EN
 */
export const THEMES = {
  salvaguardas: {
    keywords: {
      pt: ["salvaguarda", "salvaguardas", "medida de salvaguarda", "cláusula de salvaguarda"],
      es: ["salvaguardia", "salvaguardias", "medida de salvaguardia", "cláusula de salvaguardia"],
      en: ["safeguard", "safeguards", "safeguard measure", "safeguard clause"],
    },
    label: "Salvaguardas",
  },
  trqs: {
    keywords: {
      pt: ["quota tarifária", "quotas tarifárias", "trq", "contingente tarifário"],
      es: ["cuota arancelaria", "cuotas arancelarias", "contingente arancelario"],
      en: ["tariff quota", "tariff quotas", "trq", "tariff rate quota"],
    },
    label: "Quotas Tarifárias (TRQs)",
  },
  regras_origem: {
    keywords: {
      pt: ["regra de origem", "regras de origem", "origem", "certificado de origem"],
      es: ["regla de origen", "reglas de origen", "certificado de origen"],
      en: ["rule of origin", "rules of origin", "origin", "certificate of origin"],
    },
    label: "Regras de Origem",
  },
  sps_tbt: {
    keywords: {
      pt: ["sanitária", "fitossanitária", "sps", "tbt", "barreira técnica", "obstáculo técnico"],
      es: ["sanitaria", "fitosanitaria", "barrera técnica", "obstáculo técnico"],
      en: ["sanitary", "phytosanitary", "sps", "tbt", "technical barrier"],
    },
    label: "Medidas Sanitárias e Barreiras Técnicas (SPS/TBT)",
  },
  servicos: {
    keywords: {
      pt: ["serviço", "serviços", "comércio de serviços", "prestação de serviços"],
      es: ["servicio", "servicios", "comercio de servicios"],
      en: ["service", "services", "trade in services"],
    },
    label: "Comércio de Serviços",
  },
  investimentos: {
    keywords: {
      pt: ["investimento", "investimentos", "investidor", "proteção de investimentos"],
      es: ["inversión", "inversiones", "inversionista", "protección de inversiones"],
      en: ["investment", "investments", "investor", "investment protection"],
    },
    label: "Investimentos",
  },
  propriedade_intelectual: {
    keywords: {
      pt: ["propriedade intelectual", "pi", "patente", "marca", "direito autoral"],
      es: ["propiedad intelectual", "patente", "marca", "derecho de autor"],
      en: ["intellectual property", "ip", "patent", "trademark", "copyright"],
    },
    label: "Propriedade Intelectual",
  },
  compras_governamentais: {
    keywords: {
      pt: ["compra governamental", "compras governamentais", "compra pública", "licitação"],
      es: ["compra gubernamental", "compras gubernamentales", "compra pública", "licitación"],
      en: ["government procurement", "public procurement"],
    },
    label: "Compras Governamentais",
  },
  meio_ambiente: {
    keywords: {
      pt: ["meio ambiente", "ambiental", "sustentabilidade", "mudança climática"],
      es: ["medio ambiente", "ambiental", "sostenibilidad", "cambio climático"],
      en: ["environment", "environmental", "sustainability", "climate change"],
    },
    label: "Meio Ambiente e Sustentabilidade",
  },
  trabalho: {
    keywords: {
      pt: ["trabalho", "trabalhista", "direito do trabalho", "oit"],
      es: ["trabajo", "laboral", "derecho laboral", "oit"],
      en: ["labor", "labour", "labor rights", "ilo"],
    },
    label: "Trabalho e Direitos Trabalhistas",
  },
  solucao_controversias: {
    keywords: {
      pt: ["solução de controvérsias", "solução de disputas", "arbitragem", "painel"],
      es: ["solución de controversias", "solución de disputas", "arbitraje", "panel"],
      en: ["dispute settlement", "dispute resolution", "arbitration", "panel"],
    },
    label: "Solução de Controvérsias",
  },
  comercio_digital: {
    keywords: {
      pt: ["comércio digital", "comércio eletrônico", "e-commerce", "digital"],
      es: ["comercio digital", "comercio electrónico", "e-commerce"],
      en: ["digital trade", "e-commerce", "electronic commerce"],
    },
    label: "Comércio Digital",
  },
};

/**
 * Detecta temas presentes em um texto
 */
export function detectThemes(text: string): string[] {
  const lowerText = text.toLowerCase();
  const detectedThemes: string[] = [];

  for (const [themeKey, theme] of Object.entries(THEMES)) {
    const allKeywords = [
      ...theme.keywords.pt,
      ...theme.keywords.es,
      ...theme.keywords.en,
    ];

    const hasTheme = allKeywords.some((keyword) =>
      lowerText.includes(keyword.toLowerCase())
    );

    if (hasTheme) {
      detectedThemes.push(themeKey);
    }
  }

  return detectedThemes;
}

/**
 * Indexa todos os acordos por temas
 * Atualiza a coluna `themes` na tabela `agreements`
 */
export async function indexAgreementsByThemes() {
  const db = await getDb();
  if (!db) {
    console.error("[ThemeIndexer] Database not available");
    return;
  }

  console.log("[ThemeIndexer] Starting theme indexation...");

  // Buscar todos os acordos
  const allAgreements = await db.select().from(agreements);

  for (const agreement of allAgreements) {
    console.log(`[ThemeIndexer] Processing: ${agreement.name}`);

    // Buscar todos os documentos deste acordo
    const docs = await db
      .select()
      .from(parentDocuments)
      .where(sql`${parentDocuments.agreementId} = ${agreement.id}`);

    // Combinar títulos dos documentos e informações gerais
    const titlesText = docs.map((d) => `${d.title || ''} ${d.documentType || ''}`).join(" ");
    const infoDoc = docs.find((d) => d.documentType === 'general');
    const combinedText = titlesText + (infoDoc ? " " + infoDoc.fullText.substring(0, 5000) : "");

    // Detectar temas
    const themes = detectThemes(combinedText);

    console.log(`  → Themes detected: ${themes.join(", ") || "none"}`);

    // Atualizar acordo com temas
    await db
      .update(agreements)
      .set({ themes: themes.length > 0 ? themes : null })
      .where(sql`${agreements.id} = ${agreement.id}`);
  }

  console.log("[ThemeIndexer] Theme indexation completed!");
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  indexAgreementsByThemes()
    .then(() => {
      console.log("✅ Done!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Error:", error);
      process.exit(1);
    });
}
