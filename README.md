# Calculadora Salário BR — 2026

Plataforma web de simulações trabalhistas e tributárias no Brasil, atualizada com a legislação oficial vigente em **2026** e pré-renderizada com SSR nativo para máxima performance e SEO.

## Base Legal 2026 Implementada

- **Salário Mínimo Nacional 2026 (Decreto nº 12.797/2025):** R$ 1.621,00
- **Tabela Progressiva INSS 2026 (Portaria Interministerial MPS/MF nº 13/2026):**
  - Até R$ 1.621,00: 7,5%
  - De R$ 1.621,01 até R$ 2.902,84: 9,0%
  - De R$ 2.902,85 até R$ 4.354,27: 12,0%
  - De R$ 4.354,28 até R$ 8.475,55: 14,0% (Teto INSS: R$ 988,09)
- **Salário-Família 2026:** R$ 67,54 por dependente elegível para remuneração de até R$ 1.980,38
- **IRRF 2026 (Lei nº 15.270/2025):**
  - Tabela progressiva mensal padrão (isento até R$ 2.428,80; dedução por dependente de R$ 189,59; desconto simplificado de R$ 607,20)
  - Redutor oficial de até R$ 312,89 para rendimentos até R$ 5.000,00 (isenção total) e fórmula linear decrescente `978,62 - 0,133145 × rendimento` entre R$ 5.000,01 e R$ 7.350,00
- **PJ & CLT vs PJ:** DAS-MEI Serviços 2026 (R$ 86,05/mês, alerta de limite anual de R$ 81.000,00), Simples Nacional progressivo (Anexos III e V com parcela a deduzir), Lucro Presumido e Custo Patronal CLT

## Funcionalidades

- **Salário Líquido**: Cálculo completo com holerite detalhado, gráfico de distribuição, horas extras, adicional noturno, sobreaviso, interjornada, DSR, vale-transporte, salário-família e consignado.
- **Férias**: 1/3 constitucional, abono pecuniário (isento de INSS e IRRF), adiantamento de 13º e trava automática de 30 dias CLT.
- **13º Salário**: 1ª parcela (sem descontos) e 2ª parcela com tributação exclusiva na fonte.
- **Rescisão (TRCT)**: Demissão sem justa causa, justa causa (Súmula 171 TST), pedido de demissão e acordo comum (Art. 484-A CLT — 50% aviso, 20% multa FGTS e saque de 80%), com quitação de consignado via garantia FGTS.
- **Consignado**: Margem de 35% empréstimo + 5% cartão (Lei nº 14.431/2022).
- **CLT vs PJ**: Comparativo mensal e anual, projeção de 12 meses, ponto de equilíbrio (break-even) e custo patronal.
- **Simulador IRPF**: Comparativo Deduções Legais vs Desconto Simplificado, aplicação do redutor Lei nº 15.270/2025 e detalhamento por faixa.
- **Exportação PDF**: Geração client-side de holerites, recibos e relatórios comparativos com `jsPDF` e `jspdf-autotable`.

## Stack Tecnológica

- **Core**: React 18, TypeScript, Vite 5, React Router 6, React Helmet Async
- **UI & Visualização**: Tailwind CSS, Lucide React, Recharts
- **Exportação**: jsPDF + jspdf-autotable
- **Qualidade & Testes**: Vitest, ESLint 9 (Flat Config), TypeScript strict

## Comandos Locais

```bash
# Instalar dependências
pnpm install

# Desenvolvimento
pnpm dev

# Verificação de tipos, lint e testes unitários
pnpm run typecheck
pnpm run lint
pnpm test

# Build completo com SSR prerendering
pnpm run build
```

## Deploy

O projeto gera HTML pré-renderizado para todas as rotas em `dist/` via `scripts/prerender-ssr.js` e está configurado para deploy na Vercel (`vercel.json`).
