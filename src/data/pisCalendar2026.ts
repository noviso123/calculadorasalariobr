// Calendário do abono salarial 2026 (ano-base 2024), aprovado pelo
// Codefat (Fase 5, F3-B9).
//
// Liberações no dia 15 de cada mês, de fevereiro a agosto, por mês de
// nascimento (PIS/Caixa); o PASEP/BB segue o final da inscrição nas
// mesmas datas. Quando o dia 15 cai em fim de semana, o crédito ocorre
// no dia útil seguinte (16/02, 16/03 e 17/08 em 2026). Saque até
// 30/12/2026. O calendário de 2027 ainda não foi divulgado.
export const PIS_2026_SCHEDULE: { born: string; date: string }[] = [
  { born: 'Janeiro', date: '16/02/2026' },
  { born: 'Fevereiro', date: '16/03/2026' },
  { born: 'Março e abril', date: '15/04/2026' },
  { born: 'Maio e junho', date: '15/05/2026' },
  { born: 'Julho e agosto', date: '15/06/2026' },
  { born: 'Setembro e outubro', date: '15/07/2026' },
  { born: 'Novembro e dezembro', date: '17/08/2026' },
];
