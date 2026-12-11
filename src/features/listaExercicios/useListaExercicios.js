import { useMemo } from "react";
import { obterPainelPorId } from "../../constants/treinos";
import { useSeries } from "../../context/SeriesContext";
import { eHoje } from "../../utils/formatarData";

export function useListaExercicios(categoria) {
  const painel = obterPainelPorId(categoria);
  const { series } = useSeries();

  const contagemHojePorExercicio = useMemo(() => {
    const mapa = {};
    const nomesPartilhados = new Set(
      painel.exercicios
        .filter((ex) => ex.partilhado)
        .map((ex) => ex.nome.toLowerCase())
    );

    for (const s of series) {
      if (!eHoje(s.criadoEmMs || s.criadoEm)) continue;
      const chave = (s.maquina || "").trim().toLowerCase();
      if (s.categoria === painel.id || nomesPartilhados.has(chave)) {
        mapa[chave] = (mapa[chave] || 0) + 1;
      }
    }
    return mapa;
  }, [series, painel]);

  return {
    painel,
    contagemHojePorExercicio,
  };
}
