import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { obterPainelPorId } from "../../constantes/treinos";
import { useAuth } from "../../context/AuthContext";
import {
  subscreverSeriesUtilizador,
  traduzirErroFirestore,
} from "../../services/treinoService";
import { eHoje } from "../../utilitarios/formatarData";

export function useListaExercicios(categoria) {
  const { utilizador } = useAuth();
  const painel = obterPainelPorId(categoria);
  const [series, setSeries] = useState([]);

  useEffect(() => {
    if (!utilizador?.uid) return;
    const cancelar = subscreverSeriesUtilizador(
      utilizador.uid,
      setSeries,
      (erro) => {
        Alert.alert("Erro de ligação", traduzirErroFirestore(erro));
      }
    );
    return cancelar;
  }, [utilizador?.uid]);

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
