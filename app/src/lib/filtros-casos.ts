import type { Especie, Situacao, StatusAtivo, Urgencia } from '@/lib/casos';
import type { Caso } from '@/lib/casos-proximos';

/** Filtros de casos (RF05). Grupo vazio = não filtra por ele. */
export type FiltrosCasos = {
  especie: Especie[];
  situacao: Situacao[];
  urgencia: Urgencia[];
  status: StatusAtivo[];
};

export const SEM_FILTROS: FiltrosCasos = { especie: [], situacao: [], urgencia: [], status: [] };

/** Quantos grupos estão filtrando (para o selo do botão "Filtros"). */
export function contarFiltros(f: FiltrosCasos) {
  return [f.especie, f.situacao, f.urgencia, f.status].filter((g) => g.length > 0).length;
}

/** Atalho "Urgentes" do mapa: ligado quando o único filtro de urgência é "alta". */
export function soUrgentes(f: FiltrosCasos) {
  return f.urgencia.length === 1 && f.urgencia[0] === 'alta';
}

/** Liga ou desliga um valor dentro de um grupo. */
export function alternar<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}

/**
 * Dentro de um grupo vale qualquer opção marcada (OU); entre grupos, todos precisam bater (E).
 * Situação: basta o caso ter uma das situações marcadas.
 * Casos antigos sem espécie somem quando há filtro de espécie.
 */
export function filtrarCasos(casos: Caso[], f: FiltrosCasos): Caso[] {
  return casos.filter(
    (c) =>
      (!f.especie.length || (c.especie !== null && f.especie.includes(c.especie))) &&
      (!f.situacao.length || c.situacao.some((s) => f.situacao.includes(s))) &&
      (!f.urgencia.length || f.urgencia.includes(c.urgencia)) &&
      (!f.status.length || (f.status as string[]).includes(c.status)),
  );
}
