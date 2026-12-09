import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Keyboard } from "react-native";
import {
  obterExercicioPorId,
  obterPainelPorId,
} from "../../constants/treinos";
import { useAuth } from "../../context/AuthContext";
import {
  adicionarSerieTreino,
  apagarSerieTreino,
  subscreverSeriesUtilizador,
  traduzirErroFirestore,
} from "../../services/treinoService";
import { eHoje } from "../../utils/formatarData";

export function useRegistarSerie(categoria, exercicioId) {
  const { utilizador } = useAuth();
  const painel = obterPainelPorId(categoria);
  const exercicio =
    obterExercicioPorId(exercicioId) || painel.exercicios[0] || null;

  const [series, setSeries] = useState([]);
  const [repeticoes, setRepeticoes] = useState("12");
  const [carga, setCarga] = useState("20");
  const [jaPreencheuInicial, setJaPreencheuInicial] = useState(false);
  const [nota, setNota] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [avisoSucesso, setAvisoSucesso] = useState("");
  const [serieParaApagar, setSerieParaApagar] = useState(null);
  const temporizadorAviso = useRef(null);

  useEffect(() => {
    return () => {
      if (temporizadorAviso.current) {
        clearTimeout(temporizadorAviso.current);
      }
    };
  }, []);

  const mostrarAviso = (mensagem) => {
    setAvisoSucesso(mensagem);
    if (temporizadorAviso.current) {
      clearTimeout(temporizadorAviso.current);
    }
    temporizadorAviso.current = setTimeout(() => {
      setAvisoSucesso("");
    }, 2800);
  };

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

  const nomeExercicio = exercicio?.nome || "Exercício";
  const ePartilhado = Boolean(exercicio?.partilhado);

  const seriesDoExercicio = useMemo(
    () =>
      series.filter((s) => {
        const mesmaMaquina =
          (s.maquina || "").trim().toLowerCase() ===
          nomeExercicio.trim().toLowerCase();
        if (!mesmaMaquina) return false;
        return ePartilhado ? true : s.categoria === painel.id;
      }),
    [series, painel.id, nomeExercicio, ePartilhado]
  );

  const ultimaSerie = seriesDoExercicio[0] || null;

  useEffect(() => {
    if (!jaPreencheuInicial && ultimaSerie) {
      setRepeticoes(String(ultimaSerie.repeticoes));
      setCarga(String(ultimaSerie.carga));
      setJaPreencheuInicial(true);
    }
  }, [jaPreencheuInicial, ultimaSerie]);

  const seriesHojeExercicio = useMemo(
    () =>
      seriesDoExercicio
        .filter((s) => eHoje(s.criadoEmMs || s.criadoEm))
        .reverse(),
    [seriesDoExercicio]
  );

  const ajustarNumero = (definir, valorAtual, delta, minimo = 0) => {
    const convertido = parseFloat(valorAtual.replace(",", ".")) || 0;
    const proximo = Math.max(minimo, convertido + delta);
    definir(String(formatarPasso(proximo)));
  };

  const guardarSerie = async () => {
    if (!utilizador?.uid) return;
    Keyboard.dismiss();
    const repsNumerico = Number(repeticoes.trim());
    const cargaNumerica = parseFloat(carga.replace(",", ".")) || 0;

    if (!Number.isInteger(repsNumerico) || repsNumerico <= 0) {
      Alert.alert(
        "Repetições inválidas",
        "Insere um número inteiro de repetições superior a 0."
      );
      return;
    }

    try {
      setAGuardar(true);
      const resultado = await adicionarSerieTreino(utilizador.uid, {
        categoria: painel.id,
        maquina: nomeExercicio,
        repeticoes: repsNumerico,
        carga: cargaNumerica,
        nota,
        partilhado: ePartilhado,
      });
      setNota("");
      if (resultado?.sincronizado) {
        mostrarAviso(
          `Série registada: ${repsNumerico} reps${cargaNumerica > 0 ? ` • ${cargaNumerica} kg` : ""}`
        );
      } else {
        mostrarAviso("Guardada no telemóvel (sem internet)");
      }
    } catch (erro) {
      Alert.alert("Erro ao guardar", traduzirErroFirestore(erro));
    } finally {
      setAGuardar(false);
    }
  };

  const repetirSerie = async (item) => {
    if (!utilizador?.uid) return;
    try {
      const resultado = await adicionarSerieTreino(utilizador.uid, {
        categoria: painel.id,
        maquina: item.maquina,
        repeticoes: item.repeticoes,
        carga: item.carga,
        nota: item.nota || "",
        partilhado: ePartilhado,
      });
      if (resultado?.sincronizado) {
        mostrarAviso(
          `Série repetida: ${item.repeticoes} reps${item.carga > 0 ? ` • ${item.carga} kg` : ""}`
        );
      } else {
        mostrarAviso("Guardada no telemóvel (sem internet)");
      }
    } catch (erro) {
      Alert.alert("Erro", traduzirErroFirestore(erro));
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
          (alvo.partilhado ? "partilhados" : alvo.categoria || painel.id),
        alvo.maquinaId || alvo.maquina
      );
    } catch (erro) {
      Alert.alert("Erro ao apagar", traduzirErroFirestore(erro));
    }
  };

  return {
    painel,
    exercicio,
    repeticoes,
    setRepeticoes,
    carga,
    setCarga,
    nota,
    setNota,
    aGuardar,
    avisoSucesso,
    ultimaSerie,
    seriesHojeExercicio,
    ajustarNumero,
    guardarSerie,
    repetirSerie,
    serieParaApagar,
    pedirRemocao,
    cancelarRemocao,
    confirmarRemocao,
  };
}

function formatarPasso(valor) {
  return Number.isInteger(valor) ? valor : Number(valor.toFixed(1));
}
