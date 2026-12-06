// Regra do melhor dia de compra no cartão (Fase 5, F3-B3).
//
// O fechamento ocorre ~8 dias antes do vencimento; a compra feita no
// dia do fechamento ainda pode cair na fatura corrente — o melhor dia
// é o dia SEGUINTE ao fechamento, quando a compra entra na próxima
// fatura (e o prazo até o vencimento chega a ~40 dias).
export function closingDayForDueDay(dueDay: number): number {
  return ((dueDay - 8 + 30) % 30) || 30;
}

export function bestBuyDayForDueDay(dueDay: number): number {
  return (closingDayForDueDay(dueDay) % 30) + 1;
}
