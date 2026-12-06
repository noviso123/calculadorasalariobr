// Dimensionamento de ar-condicionado — fator de carga térmica (Fase 5, F3-B4).
//
// `exactBtu` é a capacidade calculada para o ambiente e `btu` a do
// aparelho escolhido. O fator é exibido SEM clamp: abaixo de 0,85 o
// aparelho está superdimensionado; acima de 1,35, subdimensionado
// (a versão antiga travava o valor entre 0,85 e 1,35 e escondia isso).
export function thermalLoadFactor(exactBtu: number, btu: number): number {
  return btu > 0 ? exactBtu / btu : 1;
}
