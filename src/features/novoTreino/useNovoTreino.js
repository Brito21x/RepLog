import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { obterPainelPorId } from "../../constantes/treinos";
import { useAuth } from "../../context/AuthContext";
import {
  adicionarSerieTreino,
  apagarSerieTreino,
  subscreverSeriesUtilizador,
} from "../../services/treinoService";
import { eHoje } from "../../utilitarios/formatarData";

export function useNovoTreino(categoria) {
  const { utilizador } = useAuth();
  const painel = obterPainelPorId(categoria);

  const [series, setSeries] = useState([]);
  const [maquina, setMaquina] = useState(painel.maquinasSugeridas[0]);
  const [repeticoes, setRepeticoes] = useState("12");
  const [carga, setCarga] = useState("20");
  const [nota, setNota] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  useEffect(() => {
    if (!utilizador?.uid) return;
    const cancelar = subscreverSeriesUtilizador(utilizador.uid, setSeries);
    return cancelar;
  }, [utilizador?.uid]);

  const seriesHojeCategoria = useMemo(
    () =>
      series.filter(
        (s) =>
          s.category === painel.id && eHoje(s.createdAtMs || s.createdAt)
      ),
    [series, painel.id]
  );

  const sugestoesMaquinas = useMemo(() => {
    const historicoCategoria = series
      .filter((s) => s.category === painel.id && s.machine)
      .map((s) => s.machine);
    return Array.from(
      new Set([...painel.maquinasSugeridas, ...historicoCategoria])
    );
  }, [series, painel]);

  const agrupadasHoje = useMemo(() => {
    const grupos = new Map();
    const cronologico = [...seriesHojeCategoria].reverse();
    for (const item of cronologico) {
      const chave = item.machine || "Máquina";
      if (!grupos.has(chave)) {
        grupos.set(chave, []);
      }
      grupos.get(chave).push(item);
    }
    return Array.from(grupos.entries()).reverse();
  }, [seriesHojeCategoria]);

  const ajustarNumero = (definir, valorAtual, delta, minimo = 0) => {
    const convertido = parseFloat(valorAtual.replace(",", ".")) || 0;
    const proximo = Math.max(minimo, convertido + delta);
    definir(String(proximo));
  };

  const guardarSerie = async () => {
    const maquinaLimpa = maquina.trim();
    const repsNumerico = parseInt(repeticoes, 10);
    const cargaNumerica = parseFloat(carga.replace(",", ".")) || 0;

    if (!maquinaLimpa) {
      Alert.alert(
        "Máquina em falta",
        "Escreve ou seleciona o nome da máquina."
      );
      return;
    }
    if (!repsNumerico || repsNumerico <= 0) {
      Alert.alert(
        "Repetições inválidas",
        "Insere um número de repetições superior a 0."
      );
      return;
    }

    try {
      setAGuardar(true);
      await adicionarSerieTreino(utilizador.uid, {
        categoria: painel.id,
        maquina: maquinaLimpa,
        repeticoes: repsNumerico,
        carga: cargaNumerica,
        nota,
      });
      setNota("");
    } catch (erro) {
      Alert.alert(
        "Erro ao guardar",
        erro?.message || "Não foi possível registar a série."
      );
    } finally {
      setAGuardar(false);
    }
  };

  const repetirSerie = async (item) => {
    try {
      await adicionarSerieTreino(utilizador.uid, {
        categoria: painel.id,
        maquina: item.machine,
        repeticoes: item.reps,
        carga: item.weight,
        nota: item.note || "",
      });
    } catch (erro) {
      Alert.alert(
        "Erro",
        erro?.message || "Não foi possível repetir a série."
      );
    }
  };

  const confirmarRemocao = (item) => {
    Alert.alert(
      "Remover série",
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

  return {
    painel,
    maquina,
    setMaquina,
    repeticoes,
    setRepeticoes,
    carga,
    setCarga,
    nota,
    setNota,
    aGuardar,
    seriesHojeCategoria,
    sugestoesMaquinas,
    agrupadasHoje,
    ajustarNumero,
    guardarSerie,
    repetirSerie,
    confirmarRemocao,
  };
}
