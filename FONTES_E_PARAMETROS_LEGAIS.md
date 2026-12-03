# Fontes e Parâmetros Legais (Base Oficial 2026 e Comparativo 2027)

Arquivos centrais de referência no código:
- Registro versionado imutável (2026) e candidato (2027): `src/config/taxParametersRegistry.ts`
- Motor de resolução temporal (`America/Sao_Paulo`, virada `2027-01-01T00:01:00-03:00`): `src/config/yearTransitionEngine.ts`
- Ponte de compatibilidade para as calculadoras: `src/config/taxConstants.ts`
- Módulo comparativo editorial (`12` áreas × `10` campos): `src/data/comparative2026x2027.ts`

## Parâmetros Oficiais Ativos até 31/12/2026 às 23h59 (`America/Sao_Paulo`)

| Parâmetro | Valor Oficial 2026 | Status 2026 | Referência Legal 2026 | Referência / Status 2027 |
|---|---|---|---|---|
| Salário Mínimo Nacional | R$ 1.621,00 | OFICIAL E VIGENTE | Decreto nº 12.797/2025 | R$ 1.741,00 (**PROPOSTA** — PLOA 2027) |
| Tabela e Teto INSS | 7,5% a 14% \| Teto R$ 8.475,55 \| Máx. R$ 988,09 | OFICIAL E VIGENTE | Portaria Interministerial MPS/MF nº 13/2026 | Teto R$ 8.933,23 \| Máx. R$ 1.040,96 (**PROJEÇÃO** — INPC 5,40%) |
| Salário-Família | R$ 67,54 (até R$ 1.980,38) | OFICIAL E VIGENTE | Portaria Interministerial MPS/MF nº 13/2026 | R$ 71,19 até R$ 2.087,32 (**PROJEÇÃO**) |
| IRRF / IRPF Mensal e Redutor | Isenção até R$ 5.000,00 \| Redutor até R$ 7.350,00 | OFICIAL E VIGENTE | Lei nº 15.270/2025 (vigente desde 01/01/2026) | Regra mantida (**OFICIAL E VIGENTE** também para 2027) |
| Dedução por Dependente / Simplificado IRRF | R$ 189,59 \| R$ 607,20 | OFICIAL E VIGENTE | Receita Federal / Lei nº 15.270/2025 | Regra mantida (**OFICIAL E VIGENTE**) |
| Seguro-Desemprego | Piso R$ 1.621,00 \| Teto R$ 2.518,65 | OFICIAL E VIGENTE | Tabela MTE vigente desde 11/01/2026 | Piso R$ 1.741,00 \| Teto R$ 2.654,66 (**PROJEÇÃO**) |
| PIS/PASEP (Abono Salarial) | Limite média R$ 2.766,00 (ano-base 2024) \| Máx. R$ 1.621,00 | OFICIAL E VIGENTE | EC nº 135/2024 + Resolução CODEFAT | Limite R$ 2.873,87 (ano-base 2025) \| Máx. R$ 1.741,00 (**ESTIMATIVA**) |
| DAS-MEI | INSS 5% R$ 81,05 \| Comércio R$ 82,05 \| Serviços R$ 86,05 \| Ambos R$ 87,05 | OFICIAL E VIGENTE | Decreto nº 12.797/2025 + LC nº 123/2006 | Serviços R$ 92,05 (**PROPOSTA** — vinculada ao SM PLOA 2027) |
| FGTS Saque-Aniversário | 7 faixas (50% a 5%) + parcela adicional | OFICIAL E VIGENTE | Lei nº 8.036/1990 e Lei nº 13.932/2019 | Regra mantida (**OFICIAL E VIGENTE**) |
| Simples Nacional (Anexos III e V) | 6 faixas por RBT12 + Fator R 28% | OFICIAL E VIGENTE | LC nº 123/2006 e LC nº 155/2016 | Regra mantida (**OFICIAL E VIGENTE**) |

> Nota de governança: Nenhuma projeção, proposta ou estimativa de 2027 interfere nos cálculos ativos em 2026. Após `01/01/2027 às 00h01` (`America/Sao_Paulo`), itens ainda não publicados e validados mantêm fallback automático para o último valor oficial confirmado (2026).
