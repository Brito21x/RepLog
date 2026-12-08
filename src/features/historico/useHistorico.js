import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { CORES } from "../../constantes/tema";
import { PAINEIS_TREINO } from "../../constantes/treinos";
import { useAuth } from "../../context/AuthContext";
import {
  apagarSerieTreino,
  subscreverSeriesUtilizador,
} from "../../services/treinoService";
import { formatarChaveDia } from "../../utilitarios/formatarData";

export function useHistorico(categoriaInicial) {
  const { utilizador } = useAuth();

  const [series, setSeries] = useState([]);
  const [filtroSelecionado, setFiltroSelecionado] = useState(
    typeof categoriaInicial === "string" ? categoriaInicial : "todos"
  );

  useEffect(() => {
    if (!utilizador?.uid) return;
    const cancelar = subscreverSeriesUtilizador(utilizador.uid, setSeries);
    return cancelar;
  }, [utilizador?.uid]);

  const seriesFiltradas = useMemo(() => {
    if (filtroSelecionado === "todos") return series;
    return series.filter((s) => s.category === filtroSelecionado);
  }, [series, filtroSelecionado]);

  const agrupadasPorDia = useMemo(() => {
    const mapa = new Map();
    for (const item of seriesFiltradas) {
      const chaveDia = formatarChaveDia(item.createdAtMs || item.createdAt);
      if (!mapa.has(chaveDia)) {
        mapa.set(chaveDia, []);
      }
      mapa.get(chaveDia).push(item);
    }
    return Array.from(mapa.entries());
  }, [seriesFiltradas]);

  const confirmarRemocao = (item) => {
    Alert.alert(
      "Remover registo",
      `Apagar ${item.reps} repetições em ${item.machine}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Apagar",
          style: "destructive",
          onPress: () => apagarSerieTreino(utilizador.uid, item.id),
        },
      ]
    );
  };

  const filtros = [
    { id: "todos", titulo: "Todos", cor: CORES.primaria },
    ...PAINEIS_TREINO,
  ];

  return {
    filtros,
    filtroSelecionado,
    setFiltroSelecionado,
    agrupadasPorDia,
    confirmarRemocao,
  };
}
