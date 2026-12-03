import { OFFICIAL_VERSION_2026, ParameterRegistry, REGISTRY_2026 } from '../taxParametersRegistry';

export interface TabelaAnualConfig {
  ano: 2026 | 2027;
  versao: string;
  status: 'oficial' | 'projecao';
  fonte: string;
  atualizadoEm: string;
  registry: ParameterRegistry;
}

export const TABELA_2026: TabelaAnualConfig = {
  ano: 2026,
  versao: OFFICIAL_VERSION_2026,
  status: 'oficial',
  fonte: 'Decreto nº 12.797/2025, Portaria Interministerial MPS/MF nº 13/2026, Lei nº 15.270/2025 e EC nº 135/2024',
  atualizadoEm: '03/12/2026',
  registry: REGISTRY_2026,
};
