import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { PAINEIS_TREINO } from "../../constantes/treinos";
import { useAuth } from "../../context/AuthContext";
import {
  subscreverSeriesUtilizador,
  traduzirErroFirestore,
} from "../../services/treinoService";
import {
  eHoje,
  formatarCabecalhoHoje,
  formatarHora,
} from "../../utilitarios/formatarData";

export function useEcraInicial() {
  const { utilizador, terminarSessao } = useAuth();
  const [series, setSeries] = useState([]);
  const [modalSaidaVisivel, setModalSaidaVisivel] = useState(false);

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
    modalSaidaVisivel,
    abrirModalSaida,
    fecharModalSaida,
    confirmarSaida,
  };
}
