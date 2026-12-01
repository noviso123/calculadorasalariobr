# Calculadora Salário BR — 2026 (v2.0)

Plataforma web de simulações trabalhistas e tributárias no Brasil, atualizada com a legislação oficial vigente em **2026**, pré-renderizada com SSR nativo para máxima indexação SEO e otimizada para Vercel Edge Network e Google AdSense.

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
- **Seguro-Desemprego 2026 (MTE / INPC 3,90%):** Piso R$ 1.621,00 e teto R$ 2.518,65 com elegibilidade e parcelas (3, 4 ou 5) por histórico de solicitação
- **CLT Completa:** Insalubridade (10%/20%/40%), Periculosidade (30% com regra de não acumulação Art. 193 §2º), Hora Noturna Reduzida (52m30s — Art. 73 §1º), Pensão Alimentícia dedutível do IRRF, Faltas nas Férias (Art. 130 CLT), Férias Vencidas em Dobro (Art. 137 CLT) e Acordo Comum (Art. 484-A CLT)
- **PJ & CLT vs PJ:** DAS-MEI Serviços 2026 (R$ 86,05/mês, alerta de limite anual de R$ 81.000,00), Simples Nacional progressivo (Anexos III e V) com Fator R (pró-labore 28% + INSS 11% + IRRF 2026), Lucro Presumido e Custo Patronal CLT

## Stack Tecnológica (v2.0)

- **Core:** React 19, TypeScript, Vite 8, React Router 7, React Helmet Async 3
- **Estilização & Gráficos:** Tailwind CSS 4 (`@tailwindcss/vite`), Lucide React, Recharts 3
- **Exportação:** jsPDF 4 + jspdf-autotable 5 (carregamento dinâmico sob demanda)
- **Performance & Monetização:** Google Consent Mode v2 (LGPD/GDPR), Vercel Analytics, Vercel Speed Insights, CDN immutable cache & SWR headers (`vercel.json`)
- **Qualidade & Testes:** Vitest 5, ESLint 10 (Flat Config)

## Comandos Locais

```bash
# Instalar dependências
npm install

# Desenvolvimento
npm run dev

# Verificação de tipos, lint e testes unitários
npm run typecheck
npm run lint
npm test

# Build completo com SSR prerendering
npm run build
```
