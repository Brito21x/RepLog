import { useMemo, useState } from "react";
import { Alert } from "react-native";
import { CORES } from "../../constants/tema";
import { PAINEIS_TREINO } from "../../constants/treinos";
import { useAuth } from "../../context/AuthContext";
import { useSeries } from "../../context/SeriesContext";
import {
  apagarSerieTreino,
  editarSerieTreino,
  sincronizarFilaPendente,
  traduzirErroFirestore,
} from "../../services/treinoService";
import { formatarChaveDia } from "../../utils/formatarData";

export function useHistorico(categoriaInicial, maquinaInicial) {
  const { utilizador } = useAuth();

  const { series } = useSeries();
  const [serieParaApagar, setSerieParaApagar] = useState(null);
  const [serieParaEditar, setSerieParaEditar] = useState(null);
  const [aSincronizar, setASincronizar] = useState(false);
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

  const totalPendentes = useMemo(
    () => series.filter((s) => s.pendenteSincronizacao).length,
    [series]
  );

  const sincronizarAgora = async () => {
    if (!utilizador?.uid || aSincronizar) return;
    setASincronizar(true);
    try {
      await sincronizarFilaPendente(utilizador.uid);
    } finally {
      setASincronizar(false);
    }
  };

  const pedirEdicao = (item) => setSerieParaEditar(item);
  const cancelarEdicao = () => setSerieParaEditar(null);
  const confirmarEdicao = async ({ repeticoes, carga, nota }) => {
    if (!serieParaEditar || !utilizador?.uid) return;
    const repsNumerico = Number(String(repeticoes).trim());
    const cargaNumerica = parseFloat(String(carga).replace(",", ".")) || 0;

    if (!Number.isInteger(repsNumerico) || repsNumerico <= 0) {
      Alert.alert(
        "Repetições inválidas",
        "Insere um número inteiro de repetições superior a 0."
      );
      return;
    }

    const alvo = serieParaEditar;
    setSerieParaEditar(null);
    try {
      await editarSerieTreino(utilizador.uid, alvo, {
        repeticoes: repsNumerico,
        carga: cargaNumerica,
        nota,
      });
    } catch (erro) {
      Alert.alert("Erro ao editar", traduzirErroFirestore(erro));
    }
  };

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
    totalPendentes,
    aSincronizar,
    sincronizarAgora,
    serieParaEditar,
    pedirEdicao,
    cancelarEdicao,
    confirmarEdicao,
    serieParaApagar,
    pedirRemocao,
    cancelarRemocao,
    confirmarRemocao,
  };
}
