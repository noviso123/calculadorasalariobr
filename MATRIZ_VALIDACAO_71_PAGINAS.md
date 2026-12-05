# Matriz de Validação — 90 Páginas (Calculadora Salário BR)

> Atualização (merge P1/P2, 05/12/2026): inventário atualizado para **90 rotas** — 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).

Legenda de status:
- **APROVADA**: Rota pré-renderizada em `dist/`, `title <= 60`, `description <= 160`, `H1→H2→H3` sem saltos, build/lint/TypeScript 0 erros e (quando coberta pelo motor central ou revisão direta) matemática validada.
- **AUDITADA (SEO/SSR OK)**: Rota pré-renderizada em `dist/` com SEO/hierarquia/build validados e revisão de código; testes E2E interativos de browser não executados nesta sessão local.

| Nº | Página | Rota | Arquivo Principal | Status |
|---|---|---|---|---|
| 1 | Salário Líquido | `/` | `SalaryView.tsx` | APROVADA |
| 2 | Férias | `/ferias` | `VacationView.tsx` | APROVADA |
| 3 | Décimo Terceiro | `/decimo-terceiro` | `ThirteenthView.tsx` | APROVADA |
| 4 | Rescisão | `/rescisao` | `TerminationView.tsx` | APROVADA |
| 5 | Horas Extras e DSR | `/horas-extras` | `OvertimeView.tsx` | APROVADA |
| 6 | Horas Trabalhadas | `/horas-trabalhadas` | `WorkedHoursView.tsx` | APROVADA |
| 7 | Salário por Hora | `/salario-por-hora` | `HourlyRateView.tsx` | AUDITADA (SEO/SSR OK) |
| 8 | Salário Anual | `/salario-anual` | `AnnualSalaryView.tsx` | AUDITADA (SEO/SSR OK) |
| 9 | Reajuste Salarial | `/reajuste-salarial` | `SalaryRaiseView.tsx` | AUDITADA (SEO/SSR OK) |
| 10 | Adicional Noturno / Insalubridade | `/adicional-noturno-insalubridade` | `HazardPayView.tsx` | AUDITADA (SEO/SSR OK) |
| 11 | Pensão Alimentícia | `/pensao-alimenticia` | `AlimonyView.tsx` | AUDITADA (SEO/SSR OK) |
| 12 | FGTS e Saque-Aniversário | `/fgts` | `FgtsView.tsx` | APROVADA |
| 13 | Seguro-Desemprego | `/seguro-desemprego` | `UnemploymentView.tsx` | APROVADA |
| 14 | PIS/PASEP | `/pis-pasep` | `PisPasepView.tsx` | APROVADA |
| 15 | VR/VA por Dia Útil | `/vale-refeicao-diario` | `MealVoucherDailyView.tsx` | AUDITADA (SEO/SSR OK) |
| 16 | INSS Autônomo/MEI | `/inss-autonomo-mei` | `InssAutonomoMeiView.tsx` | AUDITADA (SEO/SSR OK) |
| 17 | Calendário Trabalhista | `/calendario-trabalhista` | `Calendar2027View.tsx` | AUDITADA (SEO/SSR OK) |
| 18 | CLT vs PJ | `/comparar` | `CompareView.tsx` | APROVADA |
| 19 | Simulador IRPF | `/irpf-simulador` | `IrpfView.tsx` | APROVADA |
| 20 | Tabelas INSS e IRRF | `/tabela-inss-irrf` | `TaxTablesView.tsx` | APROVADA |
| 21 | Custo do Funcionário | `/custo-funcionario` | `EmployerCostView.tsx` | APROVADA |
| 22 | Escala 6x1 | `/escala-6x1` | `WorkSchedule6x1View.tsx` | AUDITADA (SEO/SSR OK) |
| 23 | Trocar de Emprego | `/trocar-emprego` | `JobOfferCompareView.tsx` | AUDITADA (SEO/SSR OK) |
| 24 | Preço de Venda | `/preco-de-venda` | `SellingPriceView.tsx` | AUDITADA (SEO/SSR OK) |
| 25 | Salário no Exterior | `/salario-exterior-home-office` | `RemoteForeignSalaryView.tsx` | AUDITADA (SEO/SSR OK) |
| 26 | YouTube, TikTok e Kwai | `/ganhos-youtube-tiktok` | `CreatorIncomeView.tsx` | AUDITADA (SEO/SSR OK) |
| 27 | Ganhar Dinheiro Online | `/como-ganhar-dinheiro-na-internet` | `MakeMoneyOnlineView.tsx` | AUDITADA (SEO/SSR OK) |
| 28 | Ganhar Dinheiro em 2027 | `/como-ganhar-dinheiro-2027` | `MakeMoney2027View.tsx` | AUDITADA (SEO/SSR OK) |
| 29 | Renda Extra | `/como-ganhar-renda-extra` | `ExtraIncomeView.tsx` | AUDITADA (SEO/SSR OK) |
| 30 | Conversor de Moedas | `/conversor-moedas` | `CurrencyConverterView.tsx` | AUDITADA (SEO/SSR OK) |
| 31 | Conversor de Medidas | `/conversor-medidas` | `UnitConverterView.tsx` | AUDITADA (SEO/SSR OK) |
| 32 | Conversor de Texto | `/conversor-texto` | `TextCaseConverterView.tsx` | AUDITADA (SEO/SSR OK) |
| 33 | Calculadora Normal | `/calculadora-normal` | `StandardCalculatorView.tsx` | AUDITADA (SEO/SSR OK) |
| 34 | Gerador de Senhas | `/gerador-senhas` | `PasswordGeneratorView.tsx` | APROVADA |
| 35 | Financiamento Price/SAC | `/financiamento-price-sac` | `FinancingView.tsx` | AUDITADA (SEO/SSR OK) |
| 36 | Financiamento Imobiliário | `/financiamento-imobiliario` | `RealEstateFinancingView.tsx` | AUDITADA (SEO/SSR OK) |
| 37 | Minha Casa Minha Vida | `/minha-casa-minha-vida` | `McmvSimulatorView.tsx` | AUDITADA (SEO/SSR OK) |
| 38 | Margem Consignável | `/consignado` | `ConsignedView.tsx` | AUDITADA (SEO/SSR OK) |
| 39 | Portabilidade de Consignado | `/portabilidade-consignado` | `ConsignedPortabilityView.tsx` | AUDITADA (SEO/SSR OK) |
| 40 | Conversor de Juros | `/conversor-juros` | `InterestRateConverterView.tsx` | AUDITADA (SEO/SSR OK) |
| 41 | Melhores Cartões | `/melhores-cartoes-credito` | `BestCardsView.tsx` | AUDITADA (SEO/SSR OK) |
| 42 | Juros Compostos | `/juros-compostos` | `CompoundInterestView.tsx` | APROVADA |
| 43 | Juros Simples | `/juros-simples` | `SimpleInterestView.tsx` | AUDITADA (SEO/SSR OK) |
| 44 | CDB vs LCI/LCA | `/simulador-cdb-lci` | `FixedIncomeView.tsx` | AUDITADA (SEO/SSR OK) |
| 45 | Rendimento da Poupança | `/rendimento-poupanca` | `SavingsYieldView.tsx` | AUDITADA (SEO/SSR OK) |
| 46 | Reserva de Emergência | `/reserva-emergencia` | `EmergencyFundView.tsx` | AUDITADA (SEO/SSR OK) |
| 47 | Orçamento Pessoal | `/orcamento-pessoal` | `BudgetPlannerView.tsx` | AUDITADA (SEO/SSR OK) |
| 48 | Correção IPCA | `/correcao-ipca` | `IpcaCorrectionView.tsx` | AUDITADA (SEO/SSR OK) |
| 49 | À Vista ou Parcelado | `/vista-ou-parcelado` | `CashVsInstallmentsView.tsx` | AUDITADA (SEO/SSR OK) |
| 50 | Porcentagem | `/porcentagem` | `PercentageView.tsx` | AUDITADA (SEO/SSR OK) |
| 51 | Desconto | `/calculadora-desconto` | `DiscountView.tsx` | AUDITADA (SEO/SSR OK) |
| 52 | Cashback | `/cashback` | `CashbackView.tsx` | AUDITADA (SEO/SSR OK) |
| 53 | Regra de Três | `/regra-de-tres` | `RuleOfThreeView.tsx` | AUDITADA (SEO/SSR OK) |
| 54 | Consumo de Energia | `/consumo-energia` | `EnergyCostView.tsx` | AUDITADA (SEO/SSR OK) |
| 55 | Consumo de Água | `/consumo-agua` | `WaterBillView.tsx` | AUDITADA (SEO/SSR OK) |
| 56 | Ar-Condicionado | `/ar-condicionado` | `AirConditionerView.tsx` | APROVADA |
| 57 | Financiamento de Veículo | `/financiamento-veiculo` | `CarFinancingView.tsx` | AUDITADA (SEO/SSR OK) |
| 58 | IPVA | `/simulador-ipva` | `IpvaView.tsx` | AUDITADA (SEO/SSR OK) |
| 59 | Álcool ou Gasolina | `/alcool-ou-gasolina` | `FuelCompareView.tsx` | AUDITADA (SEO/SSR OK) |
| 60 | Lucro Motorista de App | `/lucro-motorista-app` | `AppDriverProfitView.tsx` | AUDITADA (SEO/SSR OK) |
| 61 | Feriados | `/feriados-nacionais` | `NationalHolidaysView.tsx` | AUDITADA (SEO/SSR OK) |
| 62 | Dias Entre Datas | `/dias-entre-datas` | `DaysBetweenDatesView.tsx` | AUDITADA (SEO/SSR OK) |
| 63 | Dia da Semana | `/dia-da-semana` | `WeekdayCountdownView.tsx` | AUDITADA (SEO/SSR OK) |
| 64 | Calculadora de Idade | `/calculadora-idade` | `AgeCalculatorView.tsx` | AUDITADA (SEO/SSR OK) |
| 65 | IMC | `/calculadora-imc` | `BmiCalculatorView.tsx` | AUDITADA (SEO/SSR OK) |
| 66 | Água Diária | `/calculadora-agua` | `WaterIntakeView.tsx` | AUDITADA (SEO/SSR OK) |
| 67 | Calorias e Macros | `/calculadora-calorias` | `CalorieMacrosView.tsx` | AUDITADA (SEO/SSR OK) |
| 68 | Sobre | `/sobre` | `AboutView.tsx` | APROVADA |
| 69 | Política de Privacidade | `/politica-privacidade` | `PrivacyView.tsx` | APROVADA |
| 70 | Política de Cookies | `/politica-de-cookies` | `CookiesPolicyView.tsx` | APROVADA |
| 71 | Termos de Uso | `/termos` | `TermsView.tsx` | APROVADA |
| 72 | Custo de Impressão 3D | `/custo-impressao-3d` | `Print3DCostView.tsx` | AUDITADA (SEO/SSR OK) |
| 73 | Salário Mínimo 2027 (Projeção) | `/salario-minimo-2027` | `Seasonal2027View.tsx` | AUDITADA (SEO/SSR OK) |
| 74 | Tabela INSS 2027 (Projeção) | `/tabela-inss-2027` | `Seasonal2027View.tsx` | AUDITADA (SEO/SSR OK) |
| 75 | Salário Líquido 2027 (Projeção) | `/salario-liquido-2027` | `Seasonal2027View.tsx` | AUDITADA (SEO/SSR OK) |
| 76 | Guia: Salário Líquido 2026 | `/guia/salario-liquido-2026` | `GuideArticleView.tsx` | AUDITADA (SEO/SSR OK) |
| 77 | Guia: Férias CLT | `/guia/ferias-clt` | `GuideArticleView.tsx` | AUDITADA (SEO/SSR OK) |
| 78 | Guia: Décimo Terceiro 2026 | `/guia/decimo-terceiro-2026` | `GuideArticleView.tsx` | AUDITADA (SEO/SSR OK) |
| 79 | Guia: Rescisão CLT | `/guia/rescisao-clt` | `GuideArticleView.tsx` | AUDITADA (SEO/SSR OK) |
| 80 | Guia: Horas Extras e DSR | `/guia/horas-extras-dsr` | `GuideArticleView.tsx` | AUDITADA (SEO/SSR OK) |
| 81 | Contato | `/contato` | `ContactView.tsx` | AUDITADA (SEO/SSR OK) |
| 82 | Guias Práticos (Índice) | `/guias` | `GuidesIndexView.tsx` | AUDITADA (SEO/SSR OK) |
| 83 | Salário Bruto Reverso | `/salario-bruto-reverso` | `ReverseSalaryView.tsx` | AUDITADA (SEO/SSR OK) |
| 84 | Aposentadoria e Salário | `/aposentadoria` | `RetirementView.tsx` | AUDITADA (SEO/SSR OK) |
| 85 | Aviso Prévio | `/aviso-previo` | `NoticePeriodView.tsx` | AUDITADA (SEO/SSR OK) |
| 86 | Salário Mínimo | `/salario-minimo` | `MinimumWageView.tsx` | AUDITADA (SEO/SSR OK) |
| 87 | Salário Líquido de R$ 2.000 | `/salario-liquido/2000` | `NetSalaryBandView.tsx` | AUDITADA (SEO/SSR OK) |
| 88 | Salário Líquido de R$ 3.000 | `/salario-liquido/3000` | `NetSalaryBandView.tsx` | AUDITADA (SEO/SSR OK) |
| 89 | Salário Líquido de R$ 5.000 | `/salario-liquido/5000` | `NetSalaryBandView.tsx` | AUDITADA (SEO/SSR OK) |
| 90 | Salário Líquido de R$ 10.000 | `/salario-liquido/10000` | `NetSalaryBandView.tsx` | AUDITADA (SEO/SSR OK) |
