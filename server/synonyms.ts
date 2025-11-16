/**
 * Dicionário de sinônimos para termos técnicos de comércio internacional
 * Organizado por conceito, com variações em PT, ES e EN
 */

export const TRADE_SYNONYMS: Record<string, string[]> = {
  // Salvaguardas (termos técnicos + leigos)
  salvaguarda: [
    // Técnicos PT
    "salvaguarda", "salvaguardas", "medida de salvaguarda", "cláusula de salvaguarda",
    // Técnicos ES
    "salvaguardia", "salvaguardias", "medida de salvaguardia", "cláusula de salvaguardia",
    // Técnicos EN
    "safeguard", "safeguards", "safeguard measure", "safeguard clause",
    // Leigos PT
    "proteção temporária", "proteção provisória", "medida de proteção", "medida emergencial",
    "defesa comercial", "barreira temporária", "restrição temporária", "medida provisória",
    // Leigos ES
    "protección temporal", "protección provisional", "medida de protección", "medida de emergencia",
    "defensa comercial", "barrera temporal", "restricción temporal", "medida provisional",
    // Leigos EN
    "temporary protection", "provisional protection", "emergency measure", "protective measure",
    "trade defense", "temporary barrier", "temporary restriction", "provisional measure"
  ],
  
  // Quotas Tarifárias
  quota: [
    "quota", "quotas", "quota tarifária", "quotas tarifárias", "contingente", "contingente tarifário",
    "cuota", "cuotas", "cuota arancelaria", "cuotas arancelarias", "contingente arancelario",
    "tariff quota", "tariff quotas", "trq", "tariff rate quota", "quota system",
    "cota de importação", "limite de importação",
    "cupo de importación", "límite de importación",
    "import quota", "import limit"
  ],
  
  // Regras de Origem
  origem: [
    "origem", "regra de origem", "regras de origem", "certificado de origem", "comprovação de origem",
    "regla de origen", "reglas de origen", "certificado de origen", "comprobación de origen",
    "origin", "rule of origin", "rules of origin", "certificate of origin", "origin verification",
    "procedência", "país de origem", "origem preferencial",
    "procedencia", "país de origen", "origen preferencial",
    "provenance", "country of origin", "preferential origin"
  ],
  
  // Medidas Sanitárias e Fitossanitárias
  sanitaria: [
    "sanitária", "fitossanitária", "sps", "medida sanitária", "medida fitossanitária",
    "sanitaria", "fitosanitaria", "medida sanitaria", "medida fitosanitaria",
    "sanitary", "phytosanitary", "sps measure", "health measure",
    "saúde animal", "saúde vegetal", "segurança alimentar",
    "salud animal", "salud vegetal", "seguridad alimentaria",
    "animal health", "plant health", "food safety"
  ],
  
  // Barreiras Técnicas ao Comércio
  barreira_tecnica: [
    "barreira técnica", "barreiras técnicas", "tbt", "obstáculo técnico", "regulamento técnico",
    "barrera técnica", "barreras técnicas", "obstáculo técnico", "reglamento técnico",
    "technical barrier", "technical barriers", "tbt", "technical regulation",
    "norma técnica", "requisito técnico", "especificação técnica",
    "norma técnica", "requisito técnico", "especificación técnica",
    "technical standard", "technical requirement", "technical specification"
  ],
  
  // Propriedade Intelectual
  propriedade_intelectual: [
    "propriedade intelectual", "pi", "direito autoral", "patente", "marca", "indicação geográfica",
    "propiedad intelectual", "derecho de autor", "patente", "marca", "indicación geográfica",
    "intellectual property", "ip", "copyright", "patent", "trademark", "geographical indication",
    "direitos de pi", "proteção de pi", "trips",
    "derechos de pi", "protección de pi",
    "ip rights", "ip protection"
  ],
  
  // Serviços
  servicos: [
    "serviço", "serviços", "comércio de serviços", "prestação de serviços", "liberalização de serviços",
    "servicio", "servicios", "comercio de servicios", "prestación de servicios", "liberalización de servicios",
    "service", "services", "trade in services", "service provision", "services liberalization",
    "setor de serviços", "mercado de serviços",
    "sector de servicios", "mercado de servicios",
    "services sector", "services market"
  ],
  
  // Investimentos
  investimento: [
    "investimento", "investimentos", "investidor", "proteção de investimentos", "investimento estrangeiro",
    "inversión", "inversiones", "inversionista", "protección de inversiones", "inversión extranjera",
    "investment", "investments", "investor", "investment protection", "foreign investment",
    "capital estrangeiro", "fluxo de investimentos",
    "capital extranjero", "flujo de inversiones",
    "foreign capital", "investment flow"
  ],
  
  // Compras Governamentais
  compras_publicas: [
    "compra governamental", "compras governamentais", "compra pública", "licitação", "procurement",
    "compra gubernamental", "compras gubernamentales", "compra pública", "licitación",
    "government procurement", "public procurement", "public purchasing", "tender",
    "aquisição pública", "contratação pública",
    "adquisición pública", "contratación pública",
    "public acquisition", "public contracting"
  ],
  
  // Solução de Controvérsias
  controversia: [
    "controvérsia", "controvérsias", "disputa", "disputas", "solução de controvérsias", "arbitragem",
    "controversia", "controversias", "disputa", "disputas", "solución de controversias", "arbitraje",
    "dispute", "disputes", "dispute settlement", "dispute resolution", "arbitration",
    "conflito comercial", "litígio", "painel",
    "conflicto comercial", "litigio", "panel",
    "trade conflict", "litigation", "panel"
  ],
  
  // Tarifas e Acesso a Mercados (termos técnicos + leigos)
  tarifa: [
    // Técnicos PT
    "tarifa", "tarifas", "imposto de importação", "alíquota", "direito aduaneiro", "desgravação",
    // Técnicos ES
    "arancel", "aranceles", "impuesto de importación", "alícuota", "derecho aduanero", "desgravación",
    // Técnicos EN
    "tariff", "tariffs", "import duty", "customs duty", "tariff reduction", "tariff elimination",
    // Leigos PT
    "taxa de importação", "tributo aduaneiro", "imposto na fronteira", "taxa alfandegária",
    "custo de importação", "taxa de entrada", "redução de impostos", "eliminação de taxas",
    // Leigos ES
    "tasa de importación", "tributo aduanero", "impuesto en frontera", "tasa aduanera",
    "costo de importación", "tasa de entrada", "reducción de impuestos", "eliminación de tasas",
    // Leigos EN
    "import tax", "customs tax", "border tax", "entry fee",
    "import cost", "tax reduction", "fee elimination"
  ],
  
  // Comércio Digital
  digital: [
    "comércio digital", "comércio eletrônico", "e-commerce", "digital", "economia digital",
    "comercio digital", "comercio electrónico", "economía digital",
    "digital trade", "e-commerce", "electronic commerce", "digital economy",
    "transação eletrônica", "plataforma digital",
    "transacción electrónica", "plataforma digital",
    "electronic transaction", "digital platform"
  ],
  
  // Meio Ambiente e Sustentabilidade
  meio_ambiente: [
    "meio ambiente", "ambiental", "sustentabilidade", "mudança climática", "desenvolvimento sustentável",
    "medio ambiente", "ambiental", "sostenibilidad", "cambio climático", "desarrollo sostenible",
    "environment", "environmental", "sustainability", "climate change", "sustainable development",
    "proteção ambiental", "questão ambiental",
    "protección ambiental", "cuestión ambiental",
    "environmental protection", "environmental issue"
  ],
  
  // Trabalho
  trabalho: [
    "trabalho", "trabalhista", "direito do trabalho", "direitos trabalhistas", "oit",
    "trabajo", "laboral", "derecho laboral", "derechos laborales",
    "labor", "labour", "labor rights", "labour rights", "ilo",
    "condições de trabalho", "normas trabalhistas",
    "condiciones de trabajo", "normas laborales",
    "working conditions", "labor standards"
  ],
  
  // Preferências Comerciais
  preferencia: [
    "preferência", "preferências", "tratamento preferencial", "acesso preferencial",
    "preferencia", "preferencias", "tratamiento preferencial", "acceso preferencial",
    "preference", "preferences", "preferential treatment", "preferential access",
    "margem de preferência", "benefício tarifário",
    "margen de preferencia", "beneficio arancelario",
    "preference margin", "tariff benefit"
  ],
  
  // Produtos Sensíveis
  sensivel: [
    "sensível", "produto sensível", "lista de exceções", "exclusão",
    "sensible", "producto sensible", "lista de excepciones", "exclusión",
    "sensitive", "sensitive product", "exception list", "exclusion",
    "produto excluído", "setor sensível",
    "producto excluido", "sector sensible",
    "excluded product", "sensitive sector"
  ],
};

/**
 * Expande uma query adicionando sinônimos relevantes
 */
export function expandQuery(query: string): string[] {
  const lowerQuery = query.toLowerCase();
  const expansions = new Set<string>([query]); // Sempre incluir query original
  
  // Para cada grupo de sinônimos
  for (const [concept, synonyms] of Object.entries(TRADE_SYNONYMS)) {
    // Verificar se algum sinônimo aparece na query
    const matchedSynonym = synonyms.find(syn => 
      lowerQuery.includes(syn.toLowerCase())
    );
    
    if (matchedSynonym) {
      // Adicionar variações principais (primeiras 5 de cada grupo)
      synonyms.slice(0, 5).forEach(syn => {
        // Substituir o termo encontrado pelo sinônimo
        const expandedQuery = query.replace(
          new RegExp(matchedSynonym, 'gi'),
          syn
        );
        expansions.add(expandedQuery);
      });
    }
  }
  
  return Array.from(expansions);
}

/**
 * Extrai termos-chave de uma query para busca
 */
export function extractKeyTerms(query: string): string[] {
  const terms = new Set<string>();
  const lowerQuery = query.toLowerCase();
  
  // Adicionar query original
  terms.add(query);
  
  // Extrair termos técnicos conhecidos
  for (const synonyms of Object.values(TRADE_SYNONYMS)) {
    for (const synonym of synonyms) {
      if (lowerQuery.includes(synonym.toLowerCase())) {
        terms.add(synonym);
      }
    }
  }
  
  return Array.from(terms);
}
