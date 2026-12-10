import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { AppState } from "react-native";
import { formatarDataHora } from "../utils/formatarData";
import { auth, db } from "./firebaseConfig";

const CATEGORIAS = ["push", "pull", "legs", "upper", "partilhados"];

const PREFIXO_SERIE = {
  push: "Set_Push",
  pull: "Set_Pull",
  legs: "Set_Pernas",
  upper: "Set_Upper",
  partilhados: "Set_Partilhado",
};

const chaveFilaPendente = (uid) => `@replog_fila_pendente_v2_${uid}`;
const chaveCacheLocal = (uid) => `@replog_cache_series_v2_${uid}`;

const ouvintesLocais = new Set();
const seriesOtimistas = new Map();

function notificarOuvintesLocais() {
  for (const fn of ouvintesLocais) {
    fn();
  }
}

export function gerarIdMaquina(nomeMaquina) {
  return (nomeMaquina || "Maquina")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function extrairNumeroSerie(id, prefixo) {
  const regex = new RegExp(`^${prefixo}_(\\d+)$`);
  const match = String(id || "").match(regex);
  return match ? parseInt(match[1], 10) : 0;
}

export function traduzirErroFirestore(erro) {
  const codigo = erro?.code || "";
  if (codigo === "permission-denied") {
    return "Sem permissão no Firestore (permission-denied). Ativa as regras de leitura/escrita na Consola do Firebase.";
  }
  if (codigo === "unavailable") {
    return "Sem ligação ao servidor Firestore. Os dados serão guardados localmente e enviados assim que houver internet.";
  }
  if (codigo === "failed-precondition") {
    return (
      "O Firestore precisa de configuração adicional (" +
      (erro?.message || codigo) +
      ")."
    );
  }
  return erro?.message
    ? `${codigo ? codigo + ": " : ""}${erro.message}`
    : "Erro desconhecido no Firestore.";
}

async function lerJsonStorage(chave, padrao = []) {
  try {
    const bruto = await AsyncStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch {
    return padrao;
  }
}

async function gravarJsonStorage(chave, valor) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Ignorar falhas pontuais de escrita em cache
  }
}

function comTimeout(promessa, ms = 7000) {
  return Promise.race([
    promessa,
    new Promise((_, rejeitar) =>
      setTimeout(() => {
        const erroTimeout = new Error(
          "Tempo limite excedido ao contactar o servidor."
        );
        erroTimeout.code = "unavailable";
        rejeitar(erroTimeout);
      }, ms)
    ),
  ]);
}

async function proximoIdSerieLocal(utilizadorId, colecaoPasta, maquinaId) {
  const prefixo = PREFIXO_SERIE[colecaoPasta] || "Set_Treino";
  let maiorNumero = 0;

  const [cache, fila] = await Promise.all([
    lerJsonStorage(chaveCacheLocal(utilizadorId), []),
    lerJsonStorage(chaveFilaPendente(utilizadorId), []),
  ]);

  for (const item of cache) {
    if (
      (item.colecaoPasta || item.categoria) === colecaoPasta &&
      item.maquinaId === maquinaId
    ) {
      const n = extrairNumeroSerie(item.id, prefixo);
      if (n > maiorNumero) maiorNumero = n;
    }
  }

  for (const item of fila) {
    if (
      (item.colecaoPasta || item.categoria) === colecaoPasta &&
      item.maquinaId === maquinaId
    ) {
      const n = extrairNumeroSerie(item.serieNomeId || item.id, prefixo);
      if (n > maiorNumero) maiorNumero = n;
    }
  }

  const proximo = String(maiorNumero + 1).padStart(2, "0");
  return `${prefixo}_${proximo}`;
}

async function proximoIdSerie(utilizadorId, colecaoPasta, maquinaId) {
  const prefixo = PREFIXO_SERIE[colecaoPasta] || "Set_Treino";
  let maiorNumero = 0;

  try {
    const seriesRef = collection(
      db,
      "utilizadores",
      utilizadorId,
      colecaoPasta,
      maquinaId,
      "series"
    );
    const snap = await comTimeout(getDocs(seriesRef), 4000);
    snap.forEach((d) => {
      const n = extrairNumeroSerie(d.id, prefixo);
      if (n > maiorNumero) maiorNumero = n;
    });
  } catch {
    return proximoIdSerieLocal(utilizadorId, colecaoPasta, maquinaId);
  }

  const fila = await lerJsonStorage(chaveFilaPendente(utilizadorId), []);
  for (const item of fila) {
    if (
      (item.colecaoPasta || item.categoria) === colecaoPasta &&
      item.maquinaId === maquinaId
    ) {
      const n = extrairNumeroSerie(item.serieNomeId || item.id, prefixo);
      if (n > maiorNumero) maiorNumero = n;
    }
  }

  const proximo = String(maiorNumero + 1).padStart(2, "0");
  return `${prefixo}_${proximo}`;
}

async function enviarDocumentoFirestore(utilizadorId, serie, serieIdForcado) {
  const userAtual = auth.currentUser;
  const utilizadorRef = doc(db, "utilizadores", utilizadorId);
  const colecaoPasta = serie.colecaoPasta || serie.categoria;
  const maquinaId = serie.maquinaId || gerarIdMaquina(serie.maquina);

  const [serieId] = await Promise.all([
    serieIdForcado ||
      serie.serieNomeId ||
      proximoIdSerie(utilizadorId, colecaoPasta, maquinaId),
    setDoc(
      utilizadorRef,
      {
        nome:
          userAtual?.displayName ||
          (userAtual?.email ? userAtual.email.split("@")[0] : "Atleta"),
        email: userAtual?.email || "",
        atualizadoEm: Timestamp.fromMillis(serie.criadoEmMs),
      },
      { merge: true }
    ),
    setDoc(
      doc(db, "utilizadores", utilizadorId, colecaoPasta, maquinaId),
      {
        maquina: serie.maquina,
        categoria: serie.categoria,
        partilhado: Boolean(serie.partilhado),
        atualizadoEm: Timestamp.fromMillis(serie.criadoEmMs),
      },
      { merge: true }
    ),
  ]);

  const serieDocRef = doc(
    db,
    "utilizadores",
    utilizadorId,
    colecaoPasta,
    maquinaId,
    "series",
    serieId
  );

  await setDoc(serieDocRef, {
    categoria: serie.categoria,
    colecaoPasta,
    partilhado: Boolean(serie.partilhado),
    maquina: serie.maquina,
    maquinaId,
    repeticoes: Number(serie.repeticoes),
    carga: Number(serie.carga) || 0,
    nota: serie.nota || "",
    dataHora: serie.dataHora || formatarDataHora(serie.criadoEmMs),
    criadoEmMs: serie.criadoEmMs,
    criadoEm: Timestamp.fromMillis(serie.criadoEmMs),
  });

  return serieId;
}

let aSincronizar = false;

export async function sincronizarFilaPendente(utilizadorId) {
  if (!utilizadorId || aSincronizar) return 0;

  const fila = await lerJsonStorage(chaveFilaPendente(utilizadorId), []);
  if (fila.length === 0) return 0;

  aSincronizar = true;
  const idsEnviados = new Set();

  try {
    for (const item of [...fila].reverse()) {
      try {
        await comTimeout(
          enviarDocumentoFirestore(utilizadorId, item, item.serieNomeId),
          5000
        );
        idsEnviados.add(item.id);
      } catch (erro) {
        if (erro?.code === "permission-denied") {
          break;
        }
      }
    }

    if (idsEnviados.size > 0) {
      const filaMaisRecente = await lerJsonStorage(
        chaveFilaPendente(utilizadorId),
        []
      );
      const restantes = filaMaisRecente.filter(
        (item) => !idsEnviados.has(item.id)
      );
      await gravarJsonStorage(chaveFilaPendente(utilizadorId), restantes);
      notificarOuvintesLocais();
    }

    return idsEnviados.size;
  } finally {
    aSincronizar = false;
  }
}

export function subscreverSeriesUtilizador(
  utilizadorId,
  aoReceberDados,
  aoOcorrerErro
) {
  if (!utilizadorId) return () => {};

  const seriesPorMaquina = new Map();
  const subscricoesMaquinas = new Map();
  const categoriasRecebidas = new Set();
  let versaoEmissao = 0;

  const emitirCombinado = async () => {
    const versaoAtual = ++versaoEmissao;
    const pendentes = await lerJsonStorage(chaveFilaPendente(utilizadorId), []);
    if (versaoAtual !== versaoEmissao) return;

    let itensNuvem = [];

    if (categoriasRecebidas.size > 0) {
      for (const lista of seriesPorMaquina.values()) {
        itensNuvem.push(...lista);
      }
      if (categoriasRecebidas.size >= CATEGORIAS.length) {
        await gravarJsonStorage(chaveCacheLocal(utilizadorId), itensNuvem);
      }
    } else {
      itensNuvem = await lerJsonStorage(chaveCacheLocal(utilizadorId), []);
    }

    if (versaoAtual !== versaoEmissao) return;

    const timestampsNuvem = new Set(itensNuvem.map((i) => i.criadoEmMs));
    const otimistasAtivos = [];
    for (const [tempId, opt] of seriesOtimistas.entries()) {
      if (opt.utilizadorId !== utilizadorId) continue;
      if (timestampsNuvem.has(opt.criadoEmMs)) {
        seriesOtimistas.delete(tempId);
      } else {
        otimistasAtivos.push(opt);
      }
    }

    const combinados = [
      ...otimistasAtivos,
      ...pendentes.map((p) => ({ ...p, pendenteSincronizacao: true })),
      ...itensNuvem,
    ].sort((a, b) => (b.criadoEmMs || 0) - (a.criadoEmMs || 0));

    aoReceberDados(combinados);
  };

  emitirCombinado();
  sincronizarFilaPendente(utilizadorId);

  const ouvinteLocal = () => {
    emitirCombinado();
  };
  ouvintesLocais.add(ouvinteLocal);

  const subscricaoAppState = AppState.addEventListener("change", (estado) => {
    if (estado === "active") {
      sincronizarFilaPendente(utilizadorId);
    }
  });

  const intervaloSync = setInterval(() => {
    sincronizarFilaPendente(utilizadorId);
  }, 15000);

  const canceladoresCategorias = CATEGORIAS.map((categoria) => {
    const catRef = collection(db, "utilizadores", utilizadorId, categoria);

    return onSnapshot(
      catRef,
      (catSnapshot) => {
        categoriasRecebidas.add(categoria);
        const chavesAtuais = new Set();

        catSnapshot.docs.forEach((maquinaDoc) => {
          const chave = `${categoria}/${maquinaDoc.id}`;
          chavesAtuais.add(chave);

          if (!subscricoesMaquinas.has(chave)) {
            const seriesRef = collection(
              db,
              "utilizadores",
              utilizadorId,
              categoria,
              maquinaDoc.id,
              "series"
            );

            const cancelarSeries = onSnapshot(
              seriesRef,
              (seriesSnapshot) => {
                const lista = seriesSnapshot.docs.map((docSnap) => ({
                  id: docSnap.id,
                  maquinaId: maquinaDoc.id,
                  ...docSnap.data(),
                  pendenteSincronizacao: false,
                }));
                seriesPorMaquina.set(chave, lista);
                emitirCombinado();
              },
              (erro) => {
                if (aoOcorrerErro) aoOcorrerErro(erro);
              }
            );

            subscricoesMaquinas.set(chave, cancelarSeries);
          }
        });

        for (const [chave, cancelar] of subscricoesMaquinas.entries()) {
          if (chave.startsWith(`${categoria}/`) && !chavesAtuais.has(chave)) {
            cancelar();
            subscricoesMaquinas.delete(chave);
            seriesPorMaquina.delete(chave);
          }
        }

        emitirCombinado();
        if (!catSnapshot.metadata.fromCache) {
          sincronizarFilaPendente(utilizadorId);
        }
      },
      (erro) => {
        emitirCombinado();
        if (aoOcorrerErro) aoOcorrerErro(erro);
      }
    );
  });

  return () => {
    canceladoresCategorias.forEach((cancelar) => cancelar());
    subscricoesMaquinas.forEach((cancelar) => cancelar());
    subscricoesMaquinas.clear();
    ouvintesLocais.delete(ouvinteLocal);
    subscricaoAppState.remove();
    clearInterval(intervaloSync);
  };
}

export async function adicionarSerieTreino(
  utilizadorId,
  { categoria, maquina, repeticoes, carga = 0, nota = "", partilhado = false }
) {
  if (!utilizadorId) {
    throw new Error("Utilizador não autenticado.");
  }

  const agoraMs = Date.now();
  const maquinaLimpa = maquina.trim();
  const maquinaId = gerarIdMaquina(maquinaLimpa);
  const colecaoPasta = partilhado ? "partilhados" : categoria;

  const serie = {
    categoria,
    colecaoPasta,
    partilhado: Boolean(partilhado),
    maquina: maquinaLimpa,
    maquinaId,
    repeticoes: Number(repeticoes),
    carga: Number(carga) || 0,
    nota: nota.trim(),
    dataHora: formatarDataHora(agoraMs),
    criadoEmMs: agoraMs,
  };

  const serieNomeId = await proximoIdSerieLocal(
    utilizadorId,
    colecaoPasta,
    maquinaId
  );
  const localId = `local_${agoraMs}_${Math.random().toString(36).slice(2, 7)}`;
  const filaAtual = await lerJsonStorage(chaveFilaPendente(utilizadorId), []);
  await gravarJsonStorage(chaveFilaPendente(utilizadorId), [
    { id: localId, serieNomeId, ...serie },
    ...filaAtual,
  ]);
  notificarOuvintesLocais();

  // Tenta sincronizar em segundo plano sem bloquear a interface
  sincronizarFilaPendente(utilizadorId);

  return { id: localId, sincronizado: false };
}

export async function apagarSerieTreino(
  utilizadorId,
  serieId,
  colecaoOuCategoria,
  maquinaOuId
) {
  if (!utilizadorId || !serieId) return;

  if (String(serieId).startsWith("otimista_")) {
    seriesOtimistas.delete(serieId);
    notificarOuvintesLocais();
    return;
  }

  if (String(serieId).startsWith("local_")) {
    const filaAtual = await lerJsonStorage(chaveFilaPendente(utilizadorId), []);
    const novaFila = filaAtual.filter((item) => item.id !== serieId);
    await gravarJsonStorage(chaveFilaPendente(utilizadorId), novaFila);
    notificarOuvintesLocais();
    return;
  }

  if (!colecaoOuCategoria || !maquinaOuId) return;

  const maquinaId = gerarIdMaquina(maquinaOuId);
  const serieDocRef = doc(
    db,
    "utilizadores",
    utilizadorId,
    colecaoOuCategoria,
    maquinaId,
    "series",
    serieId
  );
  await deleteDoc(serieDocRef);
}
