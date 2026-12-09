import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { CORES } from "../../constants/tema";
import { PAINEIS_TREINO } from "../../constants/treinos";
import { useAuth } from "../../context/AuthContext";
import {
  apagarSerieTreino,
  subscreverSeriesUtilizador,
  traduzirErroFirestore,
} from "../../services/treinoService";
import { formatarChaveDia } from "../../utils/formatarData";

export function useHistorico(categoriaInicial, maquinaInicial) {
  const { utilizador } = useAuth();

  const [series, setSeries] = useState([]);
  const [serieParaApagar, setSerieParaApagar] = useState(null);
  const [filtroSelecionado, setFiltroSelecionado] = useState(
    maquinaInicial
      ? "todos"
      : typeof categoriaInicial === "string"
        ? categoriaInicial
        : "todos"
  );
  const [filtroMaquina, setFiltroMaquina] = useState(
    typeof maquinaInicial === "string" ? maquinaInicial : ""
  );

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

  const seriesFiltradas = useMemo(() => {
    return series.filter((s) => {
      if (filtroMaquina) {
        const mesmaMaquina =
          (s.maquina || "").trim().toLowerCase() ===
          filtroMaquina.trim().toLowerCase();
        if (!mesmaMaquina) return false;
      }
      if (filtroSelecionado !== "todos" && s.categoria !== filtroSelecionado) {
        return false;
      }
      return true;
    });
  }, [series, filtroSelecionado, filtroMaquina]);

  const agrupadasPorDia = useMemo(() => {
    const mapa = new Map();
    for (const item of seriesFiltradas) {
      const chaveDia = formatarChaveDia(item.criadoEmMs || item.criadoEm);
      if (!mapa.has(chaveDia)) {
        mapa.set(chaveDia, []);
      }
      mapa.get(chaveDia).push(item);
    }
    return Array.from(mapa.entries());
  }, [seriesFiltradas]);

  const pedirRemocao = (item) => setSerieParaApagar(item);
  const cancelarRemocao = () => setSerieParaApagar(null);
  const confirmarRemocao = async () => {
    if (!serieParaApagar || !utilizador?.uid) return;
    const alvo = serieParaApagar;
    setSerieParaApagar(null);
    try {
      await apagarSerieTreino(
        utilizador.uid,
        alvo.id,
        alvo.colecaoPasta ||
          (alvo.partilhado ? "partilhados" : alvo.categoria),
        alvo.maquinaId || alvo.maquina
      );
    } catch (erro) {
      Alert.alert("Erro ao apagar", traduzirErroFirestore(erro));
    }
  };

  const filtros = [
    { id: "todos", titulo: "Todos", cor: CORES.primaria },
    ...PAINEIS_TREINO,
  ];

  return {
    filtros,
    filtroSelecionado,
    setFiltroSelecionado,
    filtroMaquina,
    limparFiltroMaquina: () => setFiltroMaquina(""),
    agrupadasPorDia,
    serieParaApagar,
    pedirRemocao,
    cancelarRemocao,
    confirmarRemocao,
  };
}
