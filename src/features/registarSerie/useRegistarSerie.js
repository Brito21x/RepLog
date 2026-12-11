import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Keyboard } from "react-native";
import {
  obterExercicioPorId,
  obterPainelPorId,
} from "../../constants/treinos";
import { useAuth } from "../../context/AuthContext";
import { useSeries } from "../../context/SeriesContext";
import {
  adicionarSerieTreino,
  apagarSerieTreino,
  editarSerieTreino,
  sincronizarFilaPendente,
  traduzirErroFirestore,
} from "../../services/treinoService";
import { eHoje, formatarChaveDia } from "../../utils/formatarData";

export function useRegistarSerie(categoria, exercicioId) {
  const { utilizador } = useAuth();
  const painel = obterPainelPorId(categoria);
  const exercicio =
    obterExercicioPorId(exercicioId) || painel.exercicios[0] || null;

  const { series } = useSeries();
  const [repeticoes, setRepeticoes] = useState("12");
  const [carga, setCarga] = useState("20");
  const [jaPreencheuInicial, setJaPreencheuInicial] = useState(false);
  const [nota, setNota] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [avisoSucesso, setAvisoSucesso] = useState("");
  const [serieParaApagar, setSerieParaApagar] = useState(null);
  const [serieParaEditar, setSerieParaEditar] = useState(null);
  const [aSincronizar, setASincronizar] = useState(false);
  const temporizadorAviso = useRef(null);
  const guardandoRef = useRef(false);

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

  const ultimasTresSeries = useMemo(() => {
    const anteriores = seriesDoExercicio.filter(
      (s) => !eHoje(s.criadoEmMs || s.criadoEm)
    );
    return anteriores.slice(0, 3).reverse();
  }, [seriesDoExercicio]);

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

  const recordePessoal = useMemo(() => {
    if (seriesDoExercicio.length === 0) return null;
    const comCarga = seriesDoExercicio.filter((s) => (Number(s.carga) || 0) > 0);
    if (comCarga.length > 0) {
      return comCarga.reduce((melhor, atual) => {
        const cAtual = Number(atual.carga) || 0;
        const cMelhor = Number(melhor.carga) || 0;
        if (cAtual > cMelhor) return atual;
        if (
          cAtual === cMelhor &&
          (Number(atual.repeticoes) || 0) > (Number(melhor.repeticoes) || 0)
        ) {
          return atual;
        }
        return melhor;
      });
    }
    return seriesDoExercicio.reduce((melhor, atual) =>
      (Number(atual.repeticoes) || 0) > (Number(melhor.repeticoes) || 0)
        ? atual
        : melhor
    );
  }, [seriesDoExercicio]);

  const evolucaoMaquina = useMemo(() => {
    const anoAtual = String(new Date().getFullYear());
    const porDia = new Map();
    for (const s of seriesDoExercicio) {
      const chave = formatarChaveDia(s.criadoEmMs || s.criadoEm);
      if (chave === "sem-data") continue;
      const atual = porDia.get(chave);
      const cargaS = Number(s.carga) || 0;
      const repsS = Number(s.repeticoes) || 0;
      if (
        !atual ||
        cargaS > atual.carga ||
        (cargaS === atual.carga && repsS > atual.repeticoes)
      ) {
        const [ano, mes, dia] = chave.split("-");
        porDia.set(chave, {
          chave,
          etiqueta: ano === anoAtual ? `${dia}/${mes}` : `${dia}/${mes}/${ano.slice(2)}`,
          carga: cargaS,
          repeticoes: repsS,
        });
      }
    }

    const sessoes = Array.from(porDia.values()).reverse();
    const maxValor = Math.max(
      1,
      ...sessoes.map((s) => (s.carga > 0 ? s.carga : s.repeticoes))
    );
    const ultima = sessoes[sessoes.length - 1] || null;
    const penultima = sessoes.length >= 2 ? sessoes[sessoes.length - 2] : null;
    const diferencaCarga =
      ultima && penultima ? Number((ultima.carga - penultima.carga).toFixed(1)) : null;

    return {
      sessoes: sessoes.map((s) => ({
        ...s,
        percentagem: Math.max(
          18,
          Math.round(((s.carga > 0 ? s.carga : s.repeticoes) / maxValor) * 100)
        ),
      })),
      diferencaCarga,
    };
  }, [seriesDoExercicio]);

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

  const ajustarNumero = (definir, valorAtual, delta, minimo = 0) => {
    const convertido = parseFloat(valorAtual.replace(",", ".")) || 0;
    const proximo = Math.max(minimo, convertido + delta);
    definir(String(formatarPasso(proximo)));
  };

  const guardarSerie = async () => {
    if (!utilizador?.uid || guardandoRef.current) return;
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
      guardandoRef.current = true;
      setAGuardar(true);
      await adicionarSerieTreino(utilizador.uid, {
        categoria: painel.id,
        maquina: nomeExercicio,
        repeticoes: repsNumerico,
        carga: cargaNumerica,
        nota,
        partilhado: ePartilhado,
      });
      setNota("");
      mostrarAviso(
        `Série registada: ${repsNumerico} reps${cargaNumerica > 0 ? ` • ${cargaNumerica} kg` : ""}`
      );
    } catch (erro) {
      Alert.alert("Erro ao guardar", traduzirErroFirestore(erro));
    } finally {
      guardandoRef.current = false;
      setAGuardar(false);
    }
  };

  const repetirSerie = async (item) => {
    if (!utilizador?.uid || guardandoRef.current) return;
    try {
      guardandoRef.current = true;
      await adicionarSerieTreino(utilizador.uid, {
        categoria: painel.id,
        maquina: item.maquina,
        repeticoes: item.repeticoes,
        carga: item.carga,
        nota: item.nota || "",
        partilhado: ePartilhado,
      });
      mostrarAviso(
        `Série repetida: ${item.repeticoes} reps${item.carga > 0 ? ` • ${item.carga} kg` : ""}`
      );
    } catch (erro) {
      Alert.alert("Erro", traduzirErroFirestore(erro));
    } finally {
      guardandoRef.current = false;
    }
  };

  const pedirEdicao = (item) => setSerieParaEditar(item);
  const cancelarEdicao = () => setSerieParaEditar(null);
  const confirmarEdicao = async ({ repeticoes: novasReps, carga: novaCarga, nota: novaNota }) => {
    if (!serieParaEditar || !utilizador?.uid) return;
    const repsNumerico = Number(String(novasReps).trim());
    const cargaNumerica = parseFloat(String(novaCarga).replace(",", ".")) || 0;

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
        nota: novaNota,
      });
      mostrarAviso("Série atualizada");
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
    ultimasTresSeries,
    seriesHojeExercicio,
    recordePessoal,
    evolucaoMaquina,
    totalPendentes,
    aSincronizar,
    sincronizarAgora,
    ajustarNumero,
    guardarSerie,
    repetirSerie,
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

function formatarPasso(valor) {
  return Number.isInteger(valor) ? valor : Number(valor.toFixed(1));
}
