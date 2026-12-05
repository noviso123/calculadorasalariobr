# Arquitetura de Transição Automática 2026 → 2027 (Regra Mestra)

> Atualização (merge P1/P2, 05/12/2026): inventário atualizado para **90 rotas** — 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).

## 1. Visão Geral

O portal **Calculadora Salário BR** (76 calculadoras e ferramentas + 4 páginas institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias = **90 rotas pré-renderizadas**) opera com um **Registro Central Versionado** e um **Motor de Virada Temporal** parametrizado no fuso horário `America/Sao_Paulo`.

- **Regra atual (até 31/12/2026 às 23h59 BRT):** todas as calculadoras, exemplos, tabelas operacionais, FAQs e exportações em PDF utilizam **exclusivamente os parâmetros oficiais de 2026**. Nenhuma projeção, proposta ou estimativa de 2027 interfere nos cálculos ativos.
- **Virada programada:** `2027-01-01T00:01:00-03:00` (`01/01/2027 às 00h01`, fuso `America/Sao_Paulo`).
- **Regra pós-virada:** a partir de `01/01/2027 às 00h01`, cada parâmetro de 2027 entra em vigor **de forma independente**, somente se atender cumulativamente:
  1. `validated === true`;
  2. `status === 'OFICIAL_E_VIGENTE'` ou `'APROVADO_VIGENCIA_FUTURA'` com data de publicação (`publishedAt`) registrada;
  3. Data de vigência (`effectiveFrom`) atingida (e dentro de `effectiveUntil`, quando aplicável).
- **Fallback automático:** qualquer parâmetro de 2027 com status `PROPOSTA`, `PROJECAO`, `ESTIMATIVA`, `PENDENTE_DE_PUBLICACAO`, `NAO_CONFIRMADO`, `validated === false` ou vigência futura não atingida mantém automaticamente o último valor oficial confirmado (**base 2026**), com registro em `pending2027Parameters`.

## 2. Componentes Principais

| Módulo | Responsabilidade |
|---|---|
| `src/config/taxParametersRegistry.ts` | Define os registros `REGISTRY_2026` (oficial vigente, imutável) e `REGISTRY_2027` (parâmetros contínuos de lei permanente validados + itens pendentes de decreto/portaria 2027). |
| `src/config/yearTransitionEngine.ts` | Motor isomórfico (`isAfterTransitionInstant`, `TransitionStateManager`, `validateParameterUpdate` cobrindo todas as 10 chaves do registro, `applyParameterUpdate`, `applyServerRuntimeSnapshot`, `reviveActiveTaxParameters`, `markDeployHookTriggered`, `rollback`, `recordMonitorCheck`, `getRuntimeContext`, `buildParametersFromRegistry`). |
| `src/config/nodeTransitionStorage.ts` | Adaptador de persistência em disco (`createFileStorageAdapter`) isolado para testes, CLI e servidor Node.js. |
| `src/config/taxConstants.ts` | Ponte de compatibilidade que expõe `ACTIVE_YEAR`, `MINIMUM_WAGE`, `INSS_*`, `UNEMPLOYMENT_*`, `PIS_*`, `MEI_DAS_*` derivados de `getActiveTaxRuntime()`, além de `REFERENCE_2026` e `COMPARATIVE_2027`. |
| `src/services/taxService.ts` | Motor de cálculo central que consome dinamicamente `paramsOverride ?? getActiveTaxParameters()` em todas as fórmulas trabalhistas e tributárias. |
| `src/context/TaxRuntimeContext.tsx` | Contexto React sincronizado nas 90 rotas; reavalia o relógio em `America/Sao_Paulo` e sincroniza o snapshot efetivo de `/api/parameters-state` via `defaultTransitionManager.applyServerRuntimeSnapshot(...)` (atualizando UI e `getActiveTaxParameters()` simultaneamente pós-virada). |
| `src/data/comparative2026x2027.ts` e `src/components/Comparative2026x2027Section.tsx` | Módulo comparativo `2026 × 2027` com 12 áreas obrigatórias, 10 campos auditáveis por assunto e filtro pelos 7 estados editoriais/jurídicos. |
| `src/services/officialSourcesMonitor.ts` e `scripts/monitor-official-sources.mjs` | Monitor periódico real de fontes oficiais brasileiras (Banco Central SGS `432`, `433`, `188`, `1619`, IBGE Agregado `1737` e checagem HTTP dos portais `gov.br` e `caixa.gov.br`). |
| `api/_stateStore.ts` | Camada serverless de persistência e proteção anti-loop (`loadServerlessTransitionManager`, `persistServerlessTransitionManager`, `shouldTriggerDeployHook`) com suporte nativo à REST API do **Vercel KV / Upstash Redis**, arquivo configurável (`TRANSITION_STATE_FILE`) ou fallback em `/tmp` protegido contra re-disparos diários em 2027. |
| `api/parameters-state.ts` | Endpoint serverless `GET /api/parameters-state` que retorna estado vigente, `persistenceMode`, `effectiveParameters`, `pending2027Parameters` e `lastMonitorCheck`. |
| `api/transition-cron.ts` | Endpoint agendado diariamente às `03:01 UTC` (`00:01 America/Sao_Paulo` via `vercel.json`) que carrega o estado persistido, avalia a virada de forma idempotente, executa o monitor oficial, aplica `shouldTriggerDeployHook` e persiste o novo estado. |
| `.github/workflows/official-sources-monitor.yml` | Workflow diário no GitHub Actions (`1 3 * * *`) que executa `typecheck`, testes automatizados e `node scripts/monitor-official-sources.mjs --dry-run`. |

## 3. Banners Visíveis ao Visitante

- **Antes da virada (até `31/12/2026 às 23h59`):**
  - `Simulações: parâmetros oficiais de 2026.`
  - `Comparativo: mudanças e previsões para 2027.`
- **Após a virada (`01/01/2027 às 00h01` em diante):**
  - `Simulações: parâmetros de 2027, conforme disponibilidade e validação oficial.`
  - `Comparativo: histórico de 2026 × 2027.`

## 4. Variáveis de Ambiente Opcionais

| Variável | Uso | Obrigatória? |
|---|---|---|
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_*`) | Persiste o estado da virada e logs do monitor entre invocações serverless na Vercel (`persistenceMode: 'persistent_kv'`). Sem ela, usa armazenamento local/efêmero com guarda anti-loop para impedir disparos diários do deploy hook em 2027. | Opcional (recomendada para persistência serverless) |
| `TRANSITION_STATE_FILE` | Caminho explícito em disco para persistência quando em ambiente Node contínuo (`persistent_file`). | Opcional |
| `CRON_SECRET` | Protege `GET/POST /api/transition-cron` via header `Authorization: Bearer <CRON_SECRET>`. | Opcional (recomendada em produção) |
| `VERCEL_DEPLOY_HOOK_URL` | Webhook POST da Vercel disparado uma única vez por versão na virada (controlado por `shouldTriggerDeployHook` + `deployHookLastTriggeredVersion`) para regenerar os HTMLs SSR estáticos. | Opcional |

## 5. Rollback, Idempotência e Limitações Técnicas Documentadas

- **Idempotência:** tanto `evaluateTransition()`, quanto `applyParameterUpdate()` e `shouldTriggerDeployHook()` impedem reaplicações repetidas e loops diários de rebuild.
- **Rollback:** cada alteração via `applyParameterUpdate()` grava snapshot do `registry2027` antes da mudança, permitindo `rollback(targetVersionId)` sem afetar `REGISTRY_2026`.
- **Sincronização cliente-servidor segura:** `applyServerRuntimeSnapshot()` propaga parâmetros validados do backend em `2027`, mas **ignora** qualquer payload remoto que tente ativar `2027` antes de `01/01/2027 às 00h01` (`America/Sao_Paulo`).
- **Limitações técnicas reais:**
  - As séries JSON do **Banco Central (SGS)** e **IBGE (Agregados)** são coletadas e parseadas estruturalmente em tempo real.
  - **Portarias Interministeriais (MPS/MF), Decretos Presidenciais no DOU, Resoluções CODEFAT/MTE e tabelas da Receita Federal/Caixa** não possuem API JSON pública padronizada com schema oficial estável (são publicadas em HTML/PDF, e o portal da Caixa pode bloquear bots sem navegador por WAF). Portanto, o monitor verifica disponibilidade HTTP e exige validação matemática e aprovação nos testes antes de ativar parâmetros novos de 2027.
  - Sem um banco KV externo (`KV_REST_API_URL`/`KV_REST_API_TOKEN`), execuções serverless efêmeras na Vercel não mantêm estado de monitor entre cold starts; por segurança, `shouldTriggerDeployHook` bloqueia automaticamente re-disparos do deploy hook fora de `01/01/2027` nesse modo.
