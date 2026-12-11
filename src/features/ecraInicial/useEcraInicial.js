import * as Updates from "expo-updates";
import { useMemo, useState } from "react";
import { Alert } from "react-native";
import { PAINEIS_TREINO } from "../../constants/treinos";
import { useAuth } from "../../context/AuthContext";
import { useSeries } from "../../context/SeriesContext";
import { sincronizarFilaPendente } from "../../services/treinoService";
import {
  eHoje,
  formatarCabecalhoHoje,
  formatarDataHora,
  formatarHora,
} from "../../utils/formatarData";

export function useEcraInicial() {
  const { utilizador, terminarSessao } = useAuth();
  const { series } = useSeries();
  const [pesquisa, setPesquisa] = useState("");
  const [aSincronizar, setASincronizar] = useState(false);
  const [aVerificarUpdate, setAVerificarUpdate] = useState(false);
  const [modalPlanoVisivel, setModalPlanoVisivel] = useState(false);
  const [modalSaidaVisivel, setModalSaidaVisivel] = useState(false);

  const primeiroNome = useMemo(() => {
    if (utilizador?.displayName) {
      return utilizador.displayName.split(" ")[0];
    }
    if (utilizador?.email) {
      return utilizador.email.split("@")[0];
    }
    return "Atleta";
  }, [utilizador]);

  const seriesHoje = useMemo(
    () => series.filter((item) => eHoje(item.criadoEmMs || item.criadoEm)),
    [series]
  );

  const estatisticasPaineis = useMemo(() => {
    const mapa = {};
    for (const painel of PAINEIS_TREINO) {
      const seriesPainel = series.filter((s) => s.categoria === painel.id);
      const seriesHojePainel = seriesHoje.filter(
        (s) => s.categoria === painel.id
      );
      mapa[painel.id] = {
        total: seriesPainel.length,
        hoje: seriesHojePainel.length,
        ultimaHora: seriesPainel[0]
          ? formatarHora(seriesPainel[0].criadoEmMs || seriesPainel[0].criadoEm)
          : null,
      };
    }
    return mapa;
  }, [series, seriesHoje]);

  const resultadosPesquisa = useMemo(() => {
    const termo = normalizarTexto(pesquisa.trim());
    if (!termo) return [];

    const vistos = new Set();
    const resultados = [];

    for (const painel of PAINEIS_TREINO) {
      for (const exercicio of painel.exercicios) {
        if (vistos.has(exercicio.id)) continue;
        const corresponde =
          normalizarTexto(exercicio.nome).includes(termo) ||
          normalizarTexto(exercicio.grupo).includes(termo);
        if (corresponde) {
          vistos.add(exercicio.id);
          resultados.push({ exercicio, painel });
        }
      }
    }

    return resultados;
  }, [pesquisa]);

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

  const etiquetaVersao = useMemo(() => {
    if (Updates.isEnabled && Updates.createdAt) {
      return `Atualizado: ${formatarDataHora(Updates.createdAt)}`;
    }
    return "Versão 1.0.0";
  }, []);

  const verificarAtualizacao = async () => {
    if (aVerificarUpdate) return;
    if (!Updates.isEnabled) {
      Alert.alert(
        "Atualizações",
        "A verificação de atualizações só está disponível no APK instalado."
      );
      return;
    }

    setAVerificarUpdate(true);
    try {
      const resultado = await Updates.checkForUpdateAsync();
      if (resultado.isAvailable) {
        await Updates.fetchUpdateAsync();
        Alert.alert(
          "Atualização pronta",
          "Foi descarregada uma nova versão da RepLog. Queres aplicar agora?",
          [
            { text: "Depois", style: "cancel" },
            {
              text: "Aplicar agora",
              onPress: () => {
                Updates.reloadAsync();
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "App atualizada",
          "Já estás a usar a versão mais recente da RepLog."
        );
      }
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível verificar atualizações neste momento."
      );
    } finally {
      setAVerificarUpdate(false);
    }
  };

  const abrirModalPlano = () => setModalPlanoVisivel(true);
  const fecharModalPlano = () => setModalPlanoVisivel(false);

  const abrirModalSaida = () => setModalSaidaVisivel(true);
  const fecharModalSaida = () => setModalSaidaVisivel(false);
  const confirmarSaida = () => {
    setModalSaidaVisivel(false);
    terminarSessao();
  };

  return {
    dataHojeTexto: formatarCabecalhoHoje(),
    primeiroNome,
    totalSeriesHoje: seriesHoje.length,
    totalSeries: series.length,
    horaUltimaSerie: series[0]
      ? formatarHora(series[0].criadoEmMs || series[0].criadoEm)
      : "--:--",
    estatisticasPaineis,
    pesquisa,
    setPesquisa,
    resultadosPesquisa,
    totalPendentes,
    aSincronizar,
    sincronizarAgora,
    etiquetaVersao,
    aVerificarUpdate,
    verificarAtualizacao,
    modalPlanoVisivel,
    abrirModalPlano,
    fecharModalPlano,
    modalSaidaVisivel,
    abrirModalSaida,
    fecharModalSaida,
    confirmarSaida,
  };
}

function normalizarTexto(texto) {
  return (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
