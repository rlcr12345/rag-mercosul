# Project TODO

## Funcionalidades Principais

- [x] Implementar schema do banco de dados para acordos, documentos e chunks
- [x] Criar sistema de indexação RAG com embeddings
- [x] Desenvolver API de upload e processamento de documentos
- [x] Implementar busca semântica com vetores
- [x] Criar endpoint de consulta RAG com LLM
- [x] Desenvolver interface de upload de documentos
- [x] Criar interface de busca e consulta
- [x] Implementar visualização de resultados com citações
- [ ] Adicionar comparação entre acordos
- [ ] Implementar filtros por acordo, tema e tipo
- [x] Criar dashboard administrativo
- [x] Adicionar histórico de consultas
- [ ] Implementar sistema de feedback de respostas
- [x] Indexar 29 acordos comerciais do MERCOSUL

## Melhorias Futuras

- [ ] Processar PDFs e extrair texto completo
- [ ] Criar parent documents a partir dos PDFs
- [ ] Implementar busca por similaridade com threshold configurável
- [ ] Adicionar filtros avançados na interface de busca
- [ ] Implementar sistema de cache para consultas frequentes
- [ ] Adicionar exportação de resultados em PDF/Word
- [ ] Criar API pública para integração externa

## Bugs

- [x] Corrigir erro de API de embeddings - implementado modelo local Transformers.js

- [x] Remover assinatura "especialista" das respostas
- [x] Ajustar prompt para sistema auto-contido que busca em toda a base
- [x] Implementar busca ampla quando pergunta for sobre "todos os acordos"

## Bugs Críticos

- [x] Sistema retorna "base de dados não fornecida" em perguntas amplas - implementado busca direta em todos os acordos

- [x] Sistema retorna apenas 3 acordos em vez de 29 em perguntas amplas - 24/29 acordos indexados com sucesso (83%)

- [x] Interface web não exibe resultados das consultas - RESOLVIDO, sistema funcionando perfeitamente

- [x] Indexar 5 acordos restantes - TODOS os 29 acordos indexados com sucesso (100%)

- [x] Implementar modo público para consultas RAG sem necessidade de login

- [x] Alterar título para "Brasil e MERCOSUL: rede de acordos e negociações comerciais internacionais"
- [x] Aplicar padrão visual do Governo Federal Brasileiro (cores verde, amarelo, azul)

## Busca Multilíngue

- [x] Implementar tradução automática de queries (PT → ES, EN)
- [x] Buscar com 3 versões da query (português, espanhol, inglês)
- [x] Aumentar limite de documentos retornados para garantir cobertura de todos os 29 acordos
- [x] Remover duplicatas e consolidar resultados das 3 buscas

## Busca Híbrida e Índice por Temas

- [ ] Criar índice invertido por temas-chave (salvaguardas, TRQs, regras de origem, SPS/TBT, etc.)
- [ ] Implementar busca híbrida que consulta TODOS os 29 acordos sempre
- [ ] Aplicar ranking por similaridade para priorizar acordos mais relevantes
- [x] Corrigir cores para legibilidade - removidas cores hard-coded, usando variáveis semânticas

## Processamento de PDFs/DOCX

- [x] Verificar PDFs/DOCX disponíveis nos diretórios dos acordos (788 arquivos encontrados)
- [x] Implementar extração de texto de PDFs usando pdftotext (poppler-utils)
- [x] Detectar e separar capítulos automaticamente pelos títulos
- [x] Indexar documentos PDF completos como parent documents complementares (439 documentos técnicos indexados)
- [x] Criar índice de temas baseado nos títulos dos capítulos (12 temas: salvaguardas, quotas, origem, sanitária, barreira_técnica, propriedade_intelectual, serviços, investimento, compras_públicas, controvérsia, tarifa, acesso_mercado)
- [x] Testar busca com documentos técnicos detalhados

## Expansão de Base de Conhecimento

- [x] Criar dicionário de sinônimos para termos técnicos de comércio internacional
- [x] Implementar expansão automática de queries com sinônimos
- [x] Adicionar variações de termos em PT, ES e EN
- [x] Busca híbrida implementada - sempre consulta todos os 29 acordos

## Glossário para Usuários Leigos

- [x] Criar glossário multilíngue (PT/ES/EN) traduzindo termos técnicos para linguagem acessível
- [x] Expandir sinônimos com variações coloquiais (ex: "provisórias" = "temporárias")
- [x] Integrar glossário na expansão de queries

## Problema de Acesso Externo

- [ ] Investigar por que URL pública mostra "Example Page" ao invés do sistema RAG
- [ ] Verificar configurações de servidor e build
- [ ] Corrigir problema de acesso externo
- [ ] Testar acesso público funcionando corretamente
