// Leva 4 — W1: testes do motor do simulador de aposentadoria.
// Data de referência fixa: 08/12/2026 (new Date(Date.UTC(2026, 11, 8))).
import { describe, it, expect } from 'vitest';
import {
  simulateRetirement,
  formatDurationMonths,
  type RetirementSimulatorInput,
} from '../retirementSimulator';

const REF = new Date(Date.UTC(2026, 11, 8));

const base = (over: Partial<RetirementSimulatorInput> = {}): RetirementSimulatorInput => ({
  birthDate: '1967-06-08',
  sex: 'F',
  contributionYears: 31,
  contributionMonths: 0,
  averageSalary: 4000,
  ...over,
});

const rule = (input: RetirementSimulatorInput, ruleId: string) =>
  simulateRetirement(input, REF).rules.find((r) => r.ruleId === ruleId)!;

describe('retirementSimulator — idade mínima progressiva (2026: F 59a6m + 30a; M 64a6m + 35a)', () => {
  it('atinge agora: mulher com 59a6m e 31 anos de contribuição', () => {
    const r = rule(base({}), 'idade-progressiva');
    expect(r.status).toBe('atingida');
    expect(r.eligibleDate).toBe('2026-12-08');
    expect(r.missingAgeMonths).toBe(0);
    expect(r.missingTimeMonths).toBe(0);
    // 60% + 2% × (31 − 15) = 92% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(3680);
    expect(r.isEstimate).toBe(true);
  });

  it('futura: mulher com 58a6m e 30 anos — a progressão empurra a data para 2028', () => {
    const r = rule(base({ birthDate: '1968-06-08', contributionYears: 30 }), 'idade-progressiva');
    expect(r.status).toBe('futura');
    // Em 2027 a idade exigida é 60 anos; em 2028, 60 anos e 6 meses — ela só
    // alcança 60a6m em 2028-12-08 (a idade sobe 12m/ano e a régua, 6m/ano).
    expect(r.eligibleDate).toBe('2028-12-08');
    expect(r.missingAgeMonths).toBe(12);
    expect(r.missingTimeMonths).toBe(0);
  });

  it('futura por tempo: mulher com 59a6m mas só 28 anos de contribuição', () => {
    const r = rule(base({ contributionYears: 28 }), 'idade-progressiva');
    expect(r.status).toBe('futura');
    expect(r.missingTimeMonths).toBe(24);
    expect(r.eligibleDate).toBe('2028-12-08');
  });
});

describe('retirementSimulator — pontos (2026: F 93 + 30a; M 103 + 35a)', () => {
  it('atinge agora: mulher de 62 anos com 31 anos soma 93 pontos exatos', () => {
    const r = rule(base({ birthDate: '1964-12-08' }), 'pontos');
    expect(r.status).toBe('atingida');
    expect(r.eligibleDate).toBe('2026-12-08');
    expect(r.estimatedBenefit).toBe(3680);
  });

  it('futura: mulher de 59 anos com 31 anos soma 90 pontos — alcança em 2029', () => {
    const r = rule(base({ birthDate: '1967-12-08' }), 'pontos');
    expect(r.status).toBe('futura');
    // Os pontos sobem 1/ano e a meta também sobe 1/ano: o saldo fecha 1 ponto/ano.
    expect(r.eligibleDate).toBe('2029-12-08');
    // TRAVA W1 — "o que falta" tem de concordar com a data: faltam 36 meses
    // (2026-12-08 → 2029-12-08), não os 18 meses do cálculo com a régua
    // congelada (3 pontos ÷ 1/6 ponto por mês). A régua sobe 1 ponto/ano.
    expect(r.missingAgeMonths).toBe(36);
    expect(r.missingTimeMonths).toBe(0);
    // Com 34 anos de contribuição: 60% + 2% × 19 = 98% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(3920);
  });

  it('atinge agora: homem de 67 anos com 36 anos soma 103 pontos exatos', () => {
    const r = rule(base({ birthDate: '1959-12-08', sex: 'M', contributionYears: 36 }), 'pontos');
    expect(r.status).toBe('atingida');
    // 60% + 2% × (36 − 20) = 92% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(3680);
  });
});

describe('retirementSimulator — regra permanente (F 62 + 15a; M 65 + 20a)', () => {
  it('atinge agora: homem de 65 anos com 20 anos de contribuição', () => {
    const r = rule(base({ birthDate: '1961-12-08', sex: 'M', contributionYears: 20 }), 'permanente');
    expect(r.status).toBe('atingida');
    // 60% + 2% × (20 − 20) = 60% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(2400);
  });

  it('fronteira 2026: homem com 64a6m e 35 anos atinge a idade progressiva agora', () => {
    // 64a6m exatos em 08/12/2026: 60% + 2% × (35 − 20) = 90% de R$ 4.000,00.
    const r = rule(base({ birthDate: '1962-06-08', sex: 'M', contributionYears: 35 }), 'idade-progressiva');
    expect(r.status).toBe('atingida');
    expect(r.eligibleDate).toBe('2026-12-08');
    expect(r.estimatedBenefit).toBe(3600);
  });

  it('transição 2026/2027: em 2027 a régua é 60 anos (F) e 94 pontos', () => {
    const ref2027 = new Date(Date.UTC(2027, 0, 8));
    const input = base({ birthDate: '1967-07-08', contributionYears: 30 });
    // Idade progressiva: 59a6m em 08/01/2027, régua 2027 = 60 anos.
    const idade = simulateRetirement(input, ref2027).rules.find((x) => x.ruleId === 'idade-progressiva')!;
    expect(idade.status).toBe('futura');
    expect(idade.missingAgeMonths).toBe(6);
    expect(idade.eligibleDate).toBe('2027-07-08');
    // 60% + 2% × (30 − 15) = 90% de R$ 4.000,00 (30a6m na data).
    expect(idade.estimatedBenefit).toBe(3600);
    // Pontos: 59,5 + 30 = 89,5 pontos; meta 2027 = 94. Saldo fecha 1 ponto/ano.
    const pontos = simulateRetirement(input, ref2027).rules.find((x) => x.ruleId === 'pontos')!;
    expect(pontos.status).toBe('futura');
    expect(pontos.reason).toContain('94 pontos');
    // 2030-10-08: 63a3m + 33a9m = 97 pontos; meta 2030 = 97. Um mês antes,
    // 96,83 < 97. "O que falta" = 45 meses até a data.
    expect(pontos.eligibleDate).toBe('2030-10-08');
    expect(pontos.missingAgeMonths).toBe(45);
    // 60% + 2% × (33 − 15) = 96% de R$ 4.000,00.
    expect(pontos.estimatedBenefit).toBe(3840);
  });

  it('futura por idade: homem de 61 anos com 20 anos — falta 4 anos de idade', () => {
    const r = rule(base({ birthDate: '1965-12-08', sex: 'M', contributionYears: 20 }), 'permanente');
    expect(r.status).toBe('futura');
    expect(r.missingAgeMonths).toBe(48);
    expect(r.eligibleDate).toBe('2030-12-08');
    // Com 24 anos: 60% + 2% × 4 = 68%.
    expect(r.estimatedBenefit).toBe(2720);
  });

  it('homem que já contribuía antes da reforma precisa de só 15 anos', () => {
    const r = rule(
      base({ birthDate: '1961-12-08', sex: 'M', contributionYears: 16, timeIn2019Years: 10 }),
      'permanente',
    );
    expect(r.status).toBe('atingida');
    expect(r.reason).toContain('15 anos');
  });

  it('piso e teto: média baixa vai para o salário mínimo; média alta trava no teto', () => {
    const low = rule(base({ birthDate: '1964-12-08', averageSalary: 1500 }), 'permanente');
    expect(low.estimatedBenefit).toBe(1621);
    const high = rule(base({ birthDate: '1964-12-08', averageSalary: 20000 }), 'permanente');
    expect(high.estimatedBenefit).toBe(8475.55);
  });
});

describe('retirementSimulator — pedágio de 50%', () => {
  it('atinge agora: faltava 1 ano em 2019, hoje tem 31a6m (alvo 30a6m), sem idade mínima', () => {
    const r = rule(base({ contributionYears: 31, contributionMonths: 6, timeIn2019Years: 29 }), 'pedagio-50');
    expect(r.status).toBe('atingida');
    // O valor depende do fator previdenciário: não é estimado.
    expect(r.estimatedBenefit).toBeNull();
    expect(r.reason).toContain('fator previdenciário');
  });

  it('futura: faltava 1 ano em 2019, hoje tem 30 anos — faltam 6 meses de pedágio', () => {
    const r = rule(base({ contributionYears: 30, timeIn2019Years: 29 }), 'pedagio-50');
    expect(r.status).toBe('futura');
    expect(r.missingTimeMonths).toBe(6);
    expect(r.eligibleDate).toBe('2027-06-08');
  });

  it('não avaliável sem o tempo em 13/11/2019', () => {
    const r = rule(base({}), 'pedagio-50');
    expect(r.status).toBe('nao-avaliavel');
    expect(r.eligibleDate).toBeNull();
    expect(r.reason).toContain('13/11/2019');
  });

  it('não se aplica: faltavam 5 anos em 2019 (limite é até 2 anos)', () => {
    const r = rule(base({ timeIn2019Years: 25 }), 'pedagio-50');
    expect(r.status).toBe('nao-se-aplica');
    expect(r.reason).toContain('até 2 anos');
  });

  it('não se aplica: já tinha o tempo completo em 2019 (direito adquirido)', () => {
    const r = rule(base({ timeIn2019Years: 30 }), 'pedagio-50');
    expect(r.status).toBe('nao-se-aplica');
    expect(r.reason).toContain('direito adquirido');
  });
});

describe('retirementSimulator — pedágio de 100%', () => {
  it('atinge agora: homem com 33 anos em 2019, hoje 37 anos e 60 anos de idade — 100% da média', () => {
    const r = rule(
      base({ birthDate: '1966-12-08', sex: 'M', contributionYears: 37, timeIn2019Years: 33 }),
      'pedagio-100',
    );
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(4000);
  });

  it('futura: homem com 33 anos em 2019, hoje 35 anos e 58 anos — faltam 2 anos de tempo e de idade', () => {
    const r = rule(
      base({ birthDate: '1968-12-08', sex: 'M', contributionYears: 35, timeIn2019Years: 33 }),
      'pedagio-100',
    );
    expect(r.status).toBe('futura');
    expect(r.eligibleDate).toBe('2028-12-08');
    expect(r.missingTimeMonths).toBe(24);
    expect(r.missingAgeMonths).toBe(24);
  });

  it('não avaliável sem o tempo em 13/11/2019', () => {
    const r = rule(base({}), 'pedagio-100');
    expect(r.status).toBe('nao-avaliavel');
    expect(r.eligibleDate).toBeNull();
  });
});

describe('retirementSimulator — aposentadoria especial (ADI 6.309)', () => {
  it('atinge agora sem idade mínima: homem com 25 anos de exposição (grau 25)', () => {
    const r = rule(
      base({ birthDate: '1970-12-08', sex: 'M', contributionYears: 30, specialYears: 25, specialDegree: 25 }),
      'especial-permanente',
    );
    expect(r.status).toBe('atingida');
    expect(r.reason).toContain('ADI 6.309');
    // 60% + 2% × (30 − 20) = 80% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(3200);
  });

  it('transição por pontos: 86 pontos com 25 anos de exposição', () => {
    const r = rule(
      base({
        birthDate: '1970-12-08',
        sex: 'M',
        contributionYears: 30,
        specialYears: 25,
        specialDegree: 25,
        timeIn2019Years: 20,
      }),
      'especial-transicao',
    );
    expect(r.status).toBe('atingida');
    expect(r.reason).toContain('86 pontos');
  });

  it('futura: faltam 12 meses de exposição (grau 25)', () => {
    const r = rule(
      base({ sex: 'M', contributionYears: 30, specialYears: 24, specialDegree: 25 }),
      'especial-permanente',
    );
    expect(r.status).toBe('futura');
    expect(r.missingTimeMonths).toBe(12);
    expect(r.eligibleDate).toBe('2027-12-08');
  });

  it('não se aplica sem tempo especial; transição não avaliável sem o tempo de 2019', () => {
    expect(rule(base({}), 'especial-permanente').status).toBe('nao-se-aplica');
    expect(rule(base({}), 'especial-transicao').status).toBe('nao-se-aplica');
    const no2019 = rule(base({ specialYears: 25, specialDegree: 25 }), 'especial-transicao');
    expect(no2019.status).toBe('nao-avaliavel');
  });
});

describe('retirementSimulator — aposentadoria rural', () => {
  it('atinge agora: mulher de 55 anos com 15 anos de atividade rural — 1 salário mínimo', () => {
    const r = rule(base({ birthDate: '1971-12-08', ruralYears: 15 }), 'rural');
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(1621);
  });

  it('futura por idade: mulher de 54 anos com 15 anos de atividade rural', () => {
    const r = rule(base({ birthDate: '1972-12-08', ruralYears: 15 }), 'rural');
    expect(r.status).toBe('futura');
    expect(r.missingAgeMonths).toBe(12);
    expect(r.eligibleDate).toBe('2027-12-08');
  });

  it('não se aplica sem tempo rural', () => {
    expect(rule(base({}), 'rural').status).toBe('nao-se-aplica');
  });
});

describe('retirementSimulator — professor (RGPS)', () => {
  it('permanente atinge agora: professora de 57 anos com 25 anos de magistério', () => {
    const r = rule(base({ birthDate: '1969-12-08', contributionYears: 25, teachingYears: 25 }), 'professor-permanente');
    expect(r.status).toBe('atingida');
    // 60% + 2% × (25 − 15) = 80%.
    expect(r.estimatedBenefit).toBe(3200);
  });

  it('pontos atinge agora: professora de 59 anos com 29 anos soma 88 pontos', () => {
    const r = rule(base({ birthDate: '1967-12-08', contributionYears: 29, teachingYears: 25 }), 'professor-pontos');
    expect(r.status).toBe('atingida');
  });

  it('pontos futura: professora de 58 anos com 28 anos soma 86 pontos — "o que falta" concorda com a data', () => {
    // Meta 2026 = 88 pontos; saldo fecha 1 ponto/ano → data 2028-12-08
    // (60 anos + 30 anos = 90 pontos; meta 2028 = 90). Um mês antes, 89,83 < 90.
    const r = rule(
      base({ birthDate: '1968-12-08', contributionYears: 28, teachingYears: 25 }),
      'professor-pontos',
    );
    expect(r.status).toBe('futura');
    expect(r.eligibleDate).toBe('2028-12-08');
    // TRAVA W1 — mesmo bug da regra dos pontos: faltam 24 meses até a data,
    // não os 12 meses do cálculo com a régua congelada (2 pontos ÷ 1/6).
    expect(r.missingAgeMonths).toBe(24);
    expect(r.missingTimeMonths).toBe(0);
  });

  it('idade progressiva atinge agora: professora com 54a6m e 25 anos de magistério', () => {
    const r = rule(base({ birthDate: '1972-06-08', contributionYears: 25, teachingYears: 25 }), 'professor-idade-progressiva');
    expect(r.status).toBe('atingida');
  });

  it('pedágio de 100% atinge agora: faltavam 3 anos em 2019, hoje 28 anos de magistério e 52 anos', () => {
    const r = rule(
      base({ birthDate: '1974-12-08', contributionYears: 28, teachingYears: 28, timeIn2019Years: 22 }),
      'professor-pedagio-100',
    );
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(4000);
  });

  it('pedágio de 50% atinge agora: faltava 1 ano em 2019, hoje 25a6m de magistério', () => {
    const r = rule(
      base({ contributionYears: 26, teachingYears: 25, teachingMonths: 6, timeIn2019Years: 24 }),
      'professor-pedagio-50',
    );
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBeNull();
  });

  it('não se aplica sem magistério; pedágios não avaliáveis sem o tempo de 2019', () => {
    expect(rule(base({}), 'professor-permanente').status).toBe('nao-se-aplica');
    expect(rule(base({ teachingYears: 25 }), 'professor-pedagio-100').status).toBe('nao-avaliavel');
    expect(rule(base({ teachingYears: 25 }), 'professor-pedagio-50').status).toBe('nao-avaliavel');
  });
});

describe('retirementSimulator — pessoa com deficiência (LC 142/2013)', () => {
  it('por tempo atinge agora: deficiência grave, mulher com 20 anos — 100% da média', () => {
    const r = rule(base({ contributionYears: 20, disabilityDegree: 'grave' }), 'pcd-tempo');
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(4000);
  });

  it('por tempo atinge agora: deficiência moderada, homem com 29 anos — 100% da média', () => {
    const r = rule(base({ sex: 'M', contributionYears: 29, disabilityDegree: 'moderada' }), 'pcd-tempo');
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(4000);
  });

  it('por tempo futura: deficiência grave, mulher com 19 anos — falta 1 ano', () => {
    const r = rule(base({ contributionYears: 19, disabilityDegree: 'grave' }), 'pcd-tempo');
    expect(r.status).toBe('futura');
    expect(r.missingTimeMonths).toBe(12);
    expect(r.eligibleDate).toBe('2027-12-08');
  });

  it('por idade atinge agora: mulher de 55 anos, deficiência leve, 15 anos — 70% + 1% × 15 grupos', () => {
    const r = rule(base({ birthDate: '1971-12-08', contributionYears: 15, disabilityDegree: 'leve' }), 'pcd-idade');
    expect(r.status).toBe('atingida');
    // 70% + 15% = 85% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(3400);
  });

  it('não se aplica sem grau de deficiência', () => {
    expect(rule(base({}), 'pcd-tempo').status).toBe('nao-se-aplica');
    expect(rule(base({}), 'pcd-idade').status).toBe('nao-se-aplica');
  });
});

describe('retirementSimulator — incapacidade permanente', () => {
  it('atinge agora: laudo + acidente de trabalho — 100% da média, sem carência', () => {
    const r = rule(
      base({
        contributionYears: 5,
        disability: { hasMedicalReport: true, anyAccident: true, workAccident: true, listedSeriousDisease: false },
      }),
      'incapacidade-permanente',
    );
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(4000);
  });

  it('TRAVA W1 — acidente COMUM (fora do trabalho) dispensa a carência, mas NÃO dá 100%', () => {
    // Lei 8.213/1991, art. 26, II: acidente de QUALQUER natureza dispensa a
    // carência. Os 100% da média (EC 103/2019, art. 26, § 3º, II) valem só
    // para acidente de trabalho e doença profissional/do trabalho.
    // Com 6 meses de contribuição, sem a dispensa a regra seria futura.
    const r = rule(
      base({
        contributionYears: 0,
        contributionMonths: 6,
        disability: { hasMedicalReport: true, anyAccident: true, workAccident: false, listedSeriousDisease: false },
      }),
      'incapacidade-permanente',
    );
    expect(r.status).toBe('atingida');
    // 60% da média (não 100%): 60% de R$ 4.000,00.
    expect(r.estimatedBenefit).toBe(2400);
    expect(r.estimatedBenefit).not.toBe(4000);
    expect(r.reason).toContain('Carência dispensada');
  });

  it('doença grave listada dispensa a carência mas NÃO dá 100% (correção vs briefing)', () => {
    const r = rule(
      base({
        contributionYears: 5,
        disability: { hasMedicalReport: true, anyAccident: false, workAccident: false, listedSeriousDisease: true },
      }),
      'incapacidade-permanente',
    );
    expect(r.status).toBe('atingida');
    // 60% da média (STF, Tema 1300), não 100%.
    expect(r.estimatedBenefit).toBe(2400);
  });

  it('TRAVA W5 — exemplo do Tema 1300: homem, média R$ 4.000,00, 25 anos, neoplasia maligna → R$ 2.800,00 (70%), não R$ 4.000,00', () => {
    // EC 103/2019, art. 26, § 3º, II: os 100% valem SOMENTE para acidente de
    // trabalho, doença profissional ou doença do trabalho. A doença grave da
    // lista do art. 151 da Lei 8.213/91 dispensa a carência, mas o cálculo
    // continua 60% + 2%/ano acima de 20 anos (homem): 60% + 2% × 5 = 70%.
    const r = rule(
      base({
        sex: 'M',
        contributionYears: 25,
        averageSalary: 4000,
        disability: { hasMedicalReport: true, anyAccident: false, workAccident: false, listedSeriousDisease: true },
      }),
      'incapacidade-permanente',
    );
    expect(r.status).toBe('atingida');
    expect(r.estimatedBenefit).toBe(2800);
    expect(r.estimatedBenefit).not.toBe(4000);
    expect(r.reason).toContain('Tema 1300');
  });

  it('futura por carência: laudo, doença comum, só 6 meses de contribuição — faltam 6', () => {
    const r = rule(
      base({
        contributionYears: 0,
        contributionMonths: 6,
        disability: { hasMedicalReport: true, anyAccident: false, workAccident: false, listedSeriousDisease: false },
      }),
      'incapacidade-permanente',
    );
    expect(r.status).toBe('futura');
    expect(r.missingTimeMonths).toBe(6);
    expect(r.eligibleDate).toBe('2027-06-08');
  });

  it('não avaliável sem laudo/perícia; não se aplica sem incapacidade informada', () => {
    const noReport = rule(
      base({ disability: { hasMedicalReport: false, anyAccident: false, workAccident: false, listedSeriousDisease: false } }),
      'incapacidade-permanente',
    );
    expect(noReport.status).toBe('nao-avaliavel');
    expect(rule(base({}), 'incapacidade-permanente').status).toBe('nao-se-aplica');
  });
});

describe('retirementSimulator — RPPS e melhor regra', () => {
  it('RPPS é sempre orientação, sem valor e sem data', () => {
    const r = rule(base({}), 'rpps');
    expect(r.status).toBe('orientacao');
    expect(r.eligibleDate).toBeNull();
    expect(r.estimatedBenefit).toBeNull();
    expect(r.reason).toContain('62 anos');
    expect(r.reason).toContain('Cada ente');
  });

  it('bestRule é a menor data; no empate, o maior valor estimado', () => {
    const sim = simulateRetirement(
      base({ birthDate: '1964-12-08', timeIn2019Years: 29 }),
      REF,
    );
    // Pedágio de 100% (100% da média) e pontos/idade progressiva/permanente
    // já atingidas na data de referência — o pedágio vence no desempate.
    expect(sim.bestRule?.ruleId).toBe('pedagio-100');
    expect(sim.bestRule?.estimatedBenefit).toBe(4000);
    expect(sim.rules).toHaveLength(17);
  });

  it('bestRule existe mesmo para quem está longe de se aposentar — é futura', () => {
    const sim = simulateRetirement(base({ birthDate: '2000-01-01', contributionYears: 0 }), REF);
    // Regras universais (idade progressiva, pontos, permanente) são futuras.
    expect(sim.bestRule).not.toBeNull();
    expect(sim.bestRule?.status).toBe('futura');
  });

  it('data de nascimento inválida ou futura lança erro', () => {
    expect(() => simulateRetirement(base({ birthDate: 'não-é-data' }), REF)).toThrow('Data de nascimento inválida');
    expect(() => simulateRetirement(base({ birthDate: '2027-01-01' }), REF)).toThrow('posterior');
  });

  it('formatDurationMonths formata anos e meses em PT-BR', () => {
    expect(formatDurationMonths(0)).toBe('0 meses');
    expect(formatDurationMonths(1)).toBe('1 mês');
    expect(formatDurationMonths(18)).toBe('1 ano e 6 meses');
    expect(formatDurationMonths(360)).toBe('30 anos');
  });
});
