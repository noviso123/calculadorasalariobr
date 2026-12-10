import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { BRAZIL_STATES_HOLIDAYS } from '../../data/brazilHolidays';
import { getRouteDate } from '../../data/routeDates';
import { buildHolidayShareRows } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { usePrintPdf } from '../../hooks/usePrintPdf';
import type { HolidayPdfItem } from '../../utils/pdfGenerator';
import Schema from '../Schema';
import { Calendar, Download, Printer, Info, CheckCircle2, Clock, MapPin, Plus, Search, Trash2 } from 'lucide-react';

const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const CUSTOM_STORAGE_KEY = 'custom_holidays_br_v1';

type HolidayCategory = 'national' | 'state' | 'municipal' | 'optional';
type HolidayFilter = 'all' | HolidayCategory;

interface HolidayItem {
  id: string;
  date: Date;
  name: string;
  category: HolidayCategory;
  typeLabel: string;
  scopeLabel: string;
  cltRule: string;
  curiosity: string;
}

interface StoredCustomHoliday {
  id: string;
  year: number;
  month: number;
  day: number;
  name: string;
  typeLabel: string;
  scopeLabel: string;
  cltRule: string;
  curiosity: string;
}

function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function formatIcsDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

const BADGE_STYLE: Record<HolidayCategory, string> = {
  national: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  state: 'bg-blue-50 text-blue-700 border-blue-200',
  municipal: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  optional: 'bg-amber-50 text-amber-700 border-amber-200',
};

const NationalHolidaysView: React.FC = () => {
  const [selectedUf, setSelectedUf] = useState<string>('ALL');
  const [selectedCity, setSelectedCity] = useState<string>('ALL_CITIES');
  const [filter, setFilter] = useState<HolidayFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [ibgeCache, setIbgeCache] = useState<Record<string, string[]>>({});
  const [loadingUf, setLoadingUf] = useState<string | null>(null);
  const ibgeCities = useMemo(() => ibgeCache[selectedUf] ?? [], [ibgeCache, selectedUf]);
  const loadingCities = loadingUf === selectedUf;

  // Permite adicionar feriado personalizado de qualquer um dos 5.570 municípios brasileiros
  const [customCityName, setCustomCityName] = useState<string>('');
  const [customHolidayName, setCustomHolidayName] = useState<string>('');
  const [customDate, setCustomDate] = useState<string>('');
  const [customHolidays, setCustomHolidays] = useState<HolidayItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as StoredCustomHoliday[];
      return parsed.map((item) => ({
        id: item.id,
        date: new Date(item.year, item.month, item.day),
        name: item.name,
        category: 'municipal',
        typeLabel: item.typeLabel,
        scopeLabel: item.scopeLabel,
        cltRule: item.cltRule,
        curiosity: item.curiosity,
      }));
    } catch {
      return [];
    }
  });

  // Busca todos os municípios oficiais do IBGE para a UF selecionada (cobre 100% dos 5.570 municípios)
  useEffect(() => {
    if (selectedUf === 'ALL' || selectedUf === 'ALL_STATES' || ibgeCache[selectedUf]) {
      return;
    }

    let cancelled = false;
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedUf}/municipios?orderBy=nome`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: { nome: string }[]) => {
        if (!cancelled && Array.isArray(data)) {
          setIbgeCache((prev) => ({ ...prev, [selectedUf]: data.map((m) => m.nome) }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIbgeCache((prev) => ({ ...prev, [selectedUf]: [] }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingUf(null);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedUf, ibgeCache]);

  // Persiste feriados municipais personalizados localmente
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const toSave: StoredCustomHoliday[] = customHolidays.map((h) => ({
        id: h.id,
        year: h.date.getFullYear(),
        month: h.date.getMonth(),
        day: h.date.getDate(),
        name: h.name,
        typeLabel: h.typeLabel,
        scopeLabel: h.scopeLabel,
        cltRule: h.cltRule,
        curiosity: h.curiosity,
      }));
      localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // ignora erro de quota
    }
  }, [customHolidays]);

  const stateList = useMemo(
    () => Object.values(BRAZIL_STATES_HOLIDAYS).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    []
  );

  const curatedCityMap = useMemo(() => {
    if (selectedUf === 'ALL' || selectedUf === 'ALL_STATES') return new Set<string>();
    const list = BRAZIL_STATES_HOLIDAYS[selectedUf]?.cities ?? [];
    return new Set(list.map((c) => c.city));
  }, [selectedUf]);

  const cityDropdownOptions = useMemo(() => {
    if (selectedUf === 'ALL' || selectedUf === 'ALL_STATES') return [];
    const curated = (BRAZIL_STATES_HOLIDAYS[selectedUf]?.cities ?? []).map((c) => c.city);
    const merged = Array.from(new Set([...curated, ...ibgeCities]));
    return merged.sort((a, b) => {
      const aCurated = curatedCityMap.has(a);
      const bCurated = curatedCityMap.has(b);
      if (aCurated !== bCurated) return aCurated ? -1 : 1;
      return a.localeCompare(b, 'pt-BR');
    });
  }, [selectedUf, ibgeCities, curatedCityMap]);

  const allHolidays = useMemo(() => {
    const easter = getEasterDate(ACTIVE_YEAR);
    const list: HolidayItem[] = [
      {
        id: 'nat-ano-novo',
        date: new Date(ACTIVE_YEAR, 0, 1),
        name: 'Confraternização Universal (Ano Novo)',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Instituído pela Lei nº 662/1949; marca o início do ano civil no Brasil.',
      },
      {
        id: 'opt-carnaval-seg',
        date: addDays(easter, -48),
        name: 'Carnaval (Segunda-feira)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Nacional (Facultativo)',
        cltRule: 'Não é feriado nacional; trabalho normal salvo acordo/CCT.',
        curiosity: 'Tradicional véspera de Carnaval, adotada em órgãos públicos e bancos.',
      },
      {
        id: 'opt-carnaval-ter',
        date: addDays(easter, -47),
        name: 'Carnaval (Terça-feira)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Nacional (Feriado no RJ)',
        cltRule: 'Ponto facultativo na maior parte do país (feriado estadual no RJ).',
        curiosity: 'Data móvel calculada 47 dias antes do Domingo de Páscoa.',
      },
      {
        id: 'opt-cinzas',
        date: addDays(easter, -46),
        name: 'Quarta-Feira de Cinzas (até 14h)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Serviço Público',
        cltRule: 'Expediente facultativo até as 14h no serviço público federal.',
        curiosity: 'Marca o início da Quaresma no calendário cristão.',
      },
      {
        id: 'nat-sexta-santa',
        date: addDays(easter, -2),
        name: 'Sexta-Feira Santa (Paixão de Cristo)',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Feriado religioso nacional previsto na Lei nº 9.093/1995.',
      },
      {
        id: 'nat-tiradentes',
        date: new Date(ACTIVE_YEAR, 3, 21),
        name: 'Tiradentes',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Homenagem a Joaquim José da Silva Xavier, mártir da Inconfidência Mineira.',
      },
      {
        id: 'nat-trabalho',
        date: new Date(ACTIVE_YEAR, 4, 1),
        name: 'Dia Mundial do Trabalho',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Celebrado desde 1924 no Brasil em homenagem às conquistas trabalhistas.',
      },
      {
        id: 'opt-corpus-christi',
        date: addDays(easter, 60),
        name: 'Corpus Christi',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Federal (Feriado em várias cidades)',
        cltRule: 'Ponto facultativo federal; pode ser feriado municipal dependendo da cidade.',
        curiosity: 'Celebrado 60 dias após a Páscoa, sempre em uma quinta-feira.',
      },
      {
        id: 'nat-independencia',
        date: new Date(ACTIVE_YEAR, 8, 7),
        name: 'Independência do Brasil',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Comemora a proclamação da Independência em 7 de setembro de 1822.',
      },
      {
        id: 'nat-aparecida',
        date: new Date(ACTIVE_YEAR, 9, 12),
        name: 'Nossa Senhora Aparecida',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Padroeira do Brasil (Lei nº 6.802/1980); também se celebra o Dia das Crianças.',
      },
      {
        id: 'opt-servidor',
        date: new Date(ACTIVE_YEAR, 9, 28),
        name: 'Dia do Servidor Público',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Serviço Público',
        cltRule: 'Válido para servidores públicos; empresas privadas funcionam normalmente.',
        curiosity: 'Instituído pelo Decreto-Lei nº 1.713/1939.',
      },
      {
        id: 'nat-finados',
        date: new Date(ACTIVE_YEAR, 10, 2),
        name: 'Finados',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Dia dedicado à memória dos falecidos; feriado nacional pela Lei nº 10.607/2002.',
      },
      {
        id: 'nat-republica',
        date: new Date(ACTIVE_YEAR, 10, 15),
        name: 'Proclamação da República',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Marca o fim do Império e início da República em 15 de novembro de 1889.',
      },
      {
        id: 'nat-consciencia-negra',
        date: new Date(ACTIVE_YEAR, 10, 20),
        name: 'Dia Nacional de Zumbi e da Consciência Negra',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Tornou-se feriado nacional em todo o país pela Lei nº 14.759/2023.',
      },
      {
        id: 'opt-vespera-natal',
        date: new Date(ACTIVE_YEAR, 11, 24),
        name: 'Véspera de Natal (após 14h)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Federal (após 14h)',
        cltRule: 'Ponto facultativo após 14h no serviço público; empresas seguem acordo interno.',
        curiosity: 'Tradicional preparação para a ceia de Natal.',
      },
      {
        id: 'nat-natal',
        date: new Date(ACTIVE_YEAR, 11, 25),
        name: 'Natal',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        scopeLabel: 'Todo o Brasil',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Feriado nacional previsto na Lei nº 662/1949.',
      },
      {
        id: 'opt-vespera-ano-novo',
        date: new Date(ACTIVE_YEAR, 11, 31),
        name: 'Véspera de Ano Novo (após 14h)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        scopeLabel: 'Federal (após 14h)',
        cltRule: 'Ponto facultativo após 14h no serviço público; bancos fecham para balanço.',
        curiosity: 'Último dia do ano civil.',
      },
    ];

    const statesToInclude =
      selectedUf === 'ALL_STATES'
        ? stateList
        : selectedUf !== 'ALL' && BRAZIL_STATES_HOLIDAYS[selectedUf]
          ? [BRAZIL_STATES_HOLIDAYS[selectedUf]]
          : [];

    statesToInclude.forEach((st) => {
      st.stateHolidays.forEach((sh, idx) => {
        list.push({
          id: `st-${st.uf}-${idx}`,
          date: new Date(ACTIVE_YEAR, sh.month, sh.day),
          name: sh.name,
          category: 'state',
          typeLabel: `Feriado Estadual (${st.uf})`,
          scopeLabel: st.name,
          cltRule: sh.cltRule ?? `Feriado estadual obrigatório em ${st.name}: folga ou hora extra 100%.`,
          curiosity: sh.curiosity,
        });
      });

      const citiesToInclude =
        selectedUf === 'ALL_STATES' || selectedCity === 'ALL_CITIES'
          ? st.cities
          : selectedCity === 'ONLY_STATE'
            ? []
            : st.cities.filter((c) => c.city === selectedCity);

      citiesToInclude.forEach((ct) => {
        ct.holidays.forEach((mh, idx) => {
          list.push({
            id: `mun-${st.uf}-${ct.city}-${idx}`,
            date: new Date(ACTIVE_YEAR, mh.month, mh.day),
            name: mh.name,
            category: 'municipal',
            typeLabel: `Feriado Municipal (${ct.city}/${st.uf})`,
            scopeLabel: `${ct.city} - ${st.uf}`,
            cltRule: mh.cltRule ?? `Feriado municipal obrigatório em ${ct.city}: folga ou hora extra 100%.`,
            curiosity: mh.curiosity,
          });
        });
      });
    });

    list.push(...customHolidays);

    return list
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map((item) => ({
        ...item,
        dateLabel: item.date.toLocaleDateString('pt-BR'),
        weekday: WEEKDAYS[item.date.getDay()],
      }));
  }, [selectedUf, selectedCity, stateList, customHolidays]);

  const filteredHolidays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allHolidays.filter((h) => {
      if (filter !== 'all' && h.category !== filter) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.scopeLabel.toLowerCase().includes(q) ||
        h.dateLabel.includes(q) ||
        h.weekday.toLowerCase().includes(q)
      );
    });
  }, [allHolidays, filter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: allHolidays.length,
      national: allHolidays.filter((h) => h.category === 'national').length,
      state: allHolidays.filter((h) => h.category === 'state').length,
      municipal: allHolidays.filter((h) => h.category === 'municipal').length,
      optional: allHolidays.filter((h) => h.category === 'optional').length,
    }),
    [allHolidays]
  );

  const selectedCityHasNoCuratedData =
    selectedUf !== 'ALL' &&
    selectedUf !== 'ALL_STATES' &&
    selectedCity !== 'ALL_CITIES' &&
    selectedCity !== 'ONLY_STATE' &&
    !curatedCityMap.has(selectedCity);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Escopo exato do que a tela mostra (UF/cidade + categoria + busca), para o
  // PDF dedicado descrever a mesma lista filtrada.
  const scopeLabel = useMemo(() => {
    let base: string;
    if (selectedUf === 'ALL') {
      base = 'Somente Nacionais e Facultativos';
    } else if (selectedUf === 'ALL_STATES') {
      base = 'Brasil Completo (27 estados + cidades)';
    } else if (selectedCity === 'ALL_CITIES') {
      base = `${BRAZIL_STATES_HOLIDAYS[selectedUf]?.name ?? selectedUf} (${selectedUf}) — Todos os municípios`;
    } else if (selectedCity === 'ONLY_STATE') {
      base = `${BRAZIL_STATES_HOLIDAYS[selectedUf]?.name ?? selectedUf} (${selectedUf}) — Somente estaduais`;
    } else {
      base = `${selectedCity}/${selectedUf}`;
    }
    const filterLabels: Record<HolidayFilter, string> = {
      all: 'Todos',
      national: 'Nacionais',
      state: 'Estaduais',
      municipal: 'Municipais',
      optional: 'Facultativos',
    };
    const parts = [base, `Categoria: ${filterLabels[filter]}`];
    const q = searchQuery.trim();
    if (q) parts.push(`Busca: "${q}"`);
    return parts.join(' · ');
  }, [selectedUf, selectedCity, filter, searchQuery]);

  const filenameSuffix = useMemo(
    () =>
      selectedUf === 'ALL'
        ? 'nacional'
        : selectedUf === 'ALL_STATES'
          ? 'brasil-completo'
          : selectedUf.toLowerCase(),
    [selectedUf]
  );

  // Payload do PDF dedicado — os feriados JÁ FILTRADOS que a tela mostra,
  // sem recalcular nada.
  const holidaysPayload = useMemo<HolidayPdfItem[]>(
    () =>
      filteredHolidays.map((h) => ({
        date: h.dateLabel,
        weekday: h.weekday,
        name: h.name,
        type: h.typeLabel,
        cltRule: h.cltRule,
      })),
    [filteredHolidays]
  );

  // "Gerar PDF / Imprimir" abre o PDF dedicado numa nova aba, para imprimir
  // de lá; se o navegador bloquear a aba, baixa o arquivo como fallback.
  // O window.print() antigo imprimia a lista sem controle de paginação e sem
  // o escopo do filtro (UF/cidade), e os itens podiam partir no meio da página.
  // Endurecido com o `usePrintPdf` (M11): trava de duplo clique, loading e
  // mensagem visível se o import dinâmico falhar.
  const { printPdf, isPrinting, printError } = usePrintPdf();
  const handlePrintPdf = useCallback(() => {
    void printPdf(async () => {
      const mod = await import('../../utils/pdfGenerator');
      mod.openPdfInNewTab(mod.buildHolidaysPdf(holidaysPayload, scopeLabel), () =>
        mod.generateHolidaysPdf(holidaysPayload, scopeLabel, filenameSuffix)
      );
    });
  }, [printPdf, holidaysPayload, scopeLabel, filenameSuffix]);

  // Expõe a lista para o "Baixar PDF" da barra genérica: com downloadPdf
  // registrado, ele usa o gerador dedicado em vez da raspagem do DOM (que
  // gerava lixo — "ALL"/"ALL_CITIES" — nesta view).
  useEffect(() => {
    registerSimulation({
      title: `Feriados ${ACTIVE_YEAR}`,
      rows: buildHolidayShareRows(filteredHolidays, scopeLabel),
      downloadPdf: () =>
        import('../../utils/pdfGenerator').then((mod) =>
          mod.generateHolidaysPdf(holidaysPayload, scopeLabel, filenameSuffix)
        ),
    });
    return () => clearSimulation();
  }, [filteredHolidays, holidaysPayload, scopeLabel, filenameSuffix, registerSimulation, clearSimulation]);

  const handleAddCustomHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customHolidayName.trim() || !customDate) return;
    const [y, m, d] = customDate.split('-').map(Number);
    if (!y || !m || !d) return;
    const cityLabel = customCityName.trim() || 'Meu Município';
    setCustomHolidays((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        date: new Date(y, m - 1, d),
        name: `${customHolidayName.trim()} (${cityLabel})`,
        category: 'municipal',
        typeLabel: `Feriado Municipal (${cityLabel})`,
        scopeLabel: cityLabel,
        cltRule: `Feriado municipal incluído para ${cityLabel}: folga ou hora extra 100% na CLT.`,
        curiosity: 'Salvo automaticamente no navegador e incluído na exportação .ics / PDF.',
      },
    ]);
    setCustomHolidayName('');
    setCustomDate('');
  };

  const handleDownloadIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Calculadora Salario BR//Feriados Brasil//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    filteredHolidays.forEach((h, idx) => {
      const dtStart = formatIcsDate(h.date);
      const dtEnd = formatIcsDate(addDays(h.date, 1));
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:feriado-${ACTIVE_YEAR}-${idx}-${h.id}@calculadorasalariobr.vercel.app`);
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
      lines.push(`SUMMARY:${h.name} (${h.typeLabel})`);
      lines.push(`DESCRIPTION:${h.cltRule} ${h.curiosity}`);
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const suffix = selectedUf === 'ALL' ? 'nacional' : selectedUf.toLowerCase();
    a.download = `feriados-${suffix}-${ACTIVE_YEAR}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Feriados Nacionais, Estaduais e Municipais ${ACTIVE_YEAR}`;
  const pageDesc = `Consulte feriados nacionais, pontos facultativos, estaduais (27 UFs) e municipais (5.570 cidades) em ${ACTIVE_YEAR}. Exporte para agenda ou PDF.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/feriados-nacionais" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/feriados-nacionais',
          // Leva 2 (coordenador): dateModified no bloco próprio da view —
          // o Layout não emite um segundo WebPage para esta rota.
          dateModified: getRouteDate('/feriados-nacionais')?.updatedAt,
        }}
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Calendar size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                Feriados Nacionais, Estaduais e Municipais {ACTIVE_YEAR}
              </h1>
              <p className="text-sm text-slate-500">
                Feriados nacionais, estaduais das 27 UFs e diretório dos 5.570 municípios (IBGE) para registro de feriados locais conforme legislação municipal, com exportação .ics e PDF.
              </p>
              {/* Leva 2 W3 (item 13c): número conferido na fonte oficial —
                  IBGE, "Brasil | Cidades e Estados": 5.568 municípios +
                  Distrito Federal e Fernando de Noronha = 5.570 unidades
                  para fins estatísticos. */}
              <p className="text-xs text-slate-500">
                Fonte do total de municípios: IBGE — 5.568 municípios, mais o Distrito Federal e Fernando de
                Noronha, totalizando 5.570 unidades para fins estatísticos.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download size={15} />
              Integrar Agenda (.ics)
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={isPrinting}
              aria-live="polite"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <Printer size={15} />
              {isPrinting ? 'Gerando PDF...' : 'Gerar PDF / Imprimir'}
            </button>
          </div>
          {printError && (
            <p role="alert" className="mt-2 text-[11px] font-bold text-red-600 print:hidden">
              {printError}
            </p>
          )}
        </div>

        {/* Seletores em Cascata: Estado (27 UFs) + Município (IBGE 5.570) + Busca */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
          <div className="space-y-1.5">
            <label htmlFor="uf-select" className="text-xs font-black text-slate-600 uppercase flex items-center gap-1.5">
              <MapPin size={13} className="text-blue-600" />
              Estado (27 UFs)
            </label>
            <select
              id="uf-select"
              value={selectedUf}
              onChange={(e) => {
                const uf = e.target.value;
                setSelectedUf(uf);
                setSelectedCity('ALL_CITIES');
                if (uf !== 'ALL' && uf !== 'ALL_STATES' && !ibgeCache[uf]) {
                  setLoadingUf(uf);
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 outline-none focus:border-blue-600"
            >
              <option value="ALL">Somente Nacionais e Facultativos</option>
              <option value="ALL_STATES">Brasil Completo (Nacionais + Todos os 27 Estados e Cidades)</option>
              {stateList.map((st) => (
                <option key={st.uf} value={st.uf}>
                  {st.name} ({st.uf})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="city-select" className="text-xs font-black text-slate-600 uppercase">
              Município {loadingCities ? '(carregando IBGE...)' : ibgeCities.length > 0 ? `(${ibgeCities.length} do estado)` : ''}
            </label>
            <select
              id="city-select"
              value={selectedCity}
              disabled={selectedUf === 'ALL' || selectedUf === 'ALL_STATES'}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCity(val);
                if (val !== 'ALL_CITIES' && val !== 'ONLY_STATE') {
                  setCustomCityName(`${val}/${selectedUf}`);
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 outline-none focus:border-blue-600 disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="ALL_CITIES">
                {selectedUf === 'ALL_STATES'
                  ? 'Todas as capitais e principais cidades cadastradas'
                  : 'Todos os feriados municipais cadastrados do estado'}
              </option>
              <option value="ONLY_STATE">Somente Feriados Estaduais + Nacionais</option>
              {cityDropdownOptions.map((cityName) => (
                <option key={cityName} value={cityName}>
                  {curatedCityMap.has(cityName) ? `★ ${cityName} (com feriados cadastrados)` : cityName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="holiday-search" className="text-xs font-black text-slate-600 uppercase flex items-center gap-1.5">
              <Search size={13} className="text-blue-600" />
              Buscar Feriado ou Cidade
            </label>
            <input
              id="holiday-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ex: São Jorge, Tiradentes, Santos..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-800 placeholder:text-slate-500 outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {selectedCityHasNoCuratedData && (
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-900 print:hidden">
            Exibindo todos os feriados <strong>Nacionais + Estaduais de {BRAZIL_STATES_HOLIDAYS[selectedUf]?.name}</strong> válidos para{' '}
            <strong>{selectedCity}/{selectedUf}</strong>. Quer somar o feriado do aniversário ou padroeiro de {selectedCity}? Cadastre abaixo em 5 segundos — ele fica salvo no seu navegador e entra no `.ics` e PDF!
          </div>
        )}

        {/* Filtros de Categoria */}
        <div className="flex flex-wrap gap-2 print:hidden">
          {[
            { id: 'all' as const, label: `Todos (${counts.all})` },
            { id: 'national' as const, label: `Nacionais (${counts.national})` },
            { id: 'state' as const, label: `Estaduais (${counts.state})` },
            { id: 'municipal' as const, label: `Municipais (${counts.municipal})` },
            { id: 'optional' as const, label: `Facultativos (${counts.optional})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Adicionar Feriado de Qualquer Município */}
        <form
          onSubmit={handleAddCustomHoliday}
          className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/70 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end print:hidden"
        >
          <div className="space-y-1">
            <label htmlFor="custom-city" className="text-[11px] font-black text-indigo-900 uppercase">
              Sua Cidade / UF
            </label>
            <input
              id="custom-city"
              type="text"
              value={customCityName}
              onChange={(e) => setCustomCityName(e.target.value)}
              placeholder="Ex: Ribeirão Preto/SP"
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="custom-name" className="text-[11px] font-black text-indigo-900 uppercase">
              Nome do Feriado Municipal
            </label>
            <input
              id="custom-name"
              type="text"
              value={customHolidayName}
              onChange={(e) => setCustomHolidayName(e.target.value)}
              placeholder="Ex: Aniversário da Cidade"
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="custom-date" className="text-[11px] font-black text-indigo-900 uppercase">
              Data ({ACTIVE_YEAR})
            </label>
            <input
              id="custom-date"
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus size={14} />
            Incluir Município
          </button>
        </form>

        {/* Lista de Feriados */}
        <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
          {filteredHolidays.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Nenhum feriado encontrado para esse filtro. Selecione um Estado (UF) acima para exibir os feriados estaduais e municipais.
            </div>
          ) : (
            filteredHolidays.map((h) => (
              <div
                key={h.id}
                className="p-4 sm:p-5 bg-white hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-slate-900">{h.dateLabel}</span>
                    <span className="text-xs font-bold text-slate-500">({h.weekday})</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border inline-flex items-center gap-1 ${BADGE_STYLE[h.category]}`}
                    >
                      {h.category === 'optional' ? <Clock size={11} /> : <CheckCircle2 size={11} />}
                      {h.typeLabel}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-slate-800">{h.name}</h2>
                  <p className="text-xs text-slate-600">{h.cltRule}</p>
                  <p className="text-xs text-slate-500 flex items-start gap-1.5">
                    <Info size={13} className="text-blue-500 shrink-0 mt-0.5" />
                    <span>{h.curiosity}</span>
                  </p>
                </div>

                {h.id.startsWith('custom-') && (
                  <button
                    type="button"
                    onClick={() => setCustomHolidays((prev) => prev.filter((item) => item.id !== h.id))}
                    className="self-start sm:self-center p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer print:hidden"
                    title="Remover feriado adicionado"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <span>
            Trabalhou em um <strong>Feriado Nacional, Estadual ou Municipal obrigatório</strong> sem folga
            compensatória? Na CLT, o dia vale <strong>100% em dobro</strong>.
          </span>
          <Link to="/horas-extras" className="font-black text-blue-700 hover:underline">
            Calcular Hora Extra 100% →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NationalHolidaysView;
