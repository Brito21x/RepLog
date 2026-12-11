import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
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
const chaveFilaEdicoes = (uid) => `@replog_fila_edicoes_v1_${uid}`;
const chaveCacheLocal = (uid) => `@replog_cache_series_v2_${uid}`;
const chaveCacheMaquinas = (uid) => `@replog_cache_maquinas_v1_${uid}`;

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

  const serieId =
    serieIdForcado ||
    serie.serieNomeId ||
    (await proximoIdSerie(utilizadorId, colecaoPasta, maquinaId));

  const serieDocRef = doc(
    db,
    "utilizadores",
    utilizadorId,
    colecaoPasta,
    maquinaId,
    "series",
    serieId
  );

  // Grava primeiro o documento da série antes de atualizar atualizadoEm da máquina,
  // evitando que o onSnapshot leia a subcoleção antes da nova série existir.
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

  await Promise.all([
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

  return serieId;
}

let aSincronizar = false;

export async function sincronizarFilaPendente(utilizadorId) {
  if (!utilizadorId || aSincronizar) return 0;

  const [fila, filaEdicoes] = await Promise.all([
    lerJsonStorage(chaveFilaPendente(utilizadorId), []),
    lerJsonStorage(chaveFilaEdicoes(utilizadorId), []),
  ]);
  if (fila.length === 0 && filaEdicoes.length === 0) return 0;

  aSincronizar = true;
  const idsEnviados = new Set();
  const edicoesEnviadas = new Set();

  try {
    for (const item of [...fila].reverse()) {
      try {
        const serieIdFinal = await comTimeout(
          enviarDocumentoFirestore(utilizadorId, item, item.serieNomeId),
          5000
        );
        // Mantém em memória até o snapshot da nuvem confirmar a série por criadoEmMs
        const optId = `otimista_${item.criadoEmMs}_${serieIdFinal}`;
        seriesOtimistas.set(optId, {
          ...item,
          id: serieIdFinal || item.id,
          utilizadorId,
          pendenteSincronizacao: false,
        });
        idsEnviados.add(item.id);
      } catch (erro) {
        if (erro?.code === "permission-denied") {
          break;
        }
      }
    }

    for (const edicao of filaEdicoes) {
      try {
        const serieDocRef = doc(
          db,
          "utilizadores",
          utilizadorId,
          edicao.colecaoPasta,
          edicao.maquinaId,
          "series",
          edicao.serieId
        );
        await comTimeout(
          setDoc(
            serieDocRef,
            {
              repeticoes: Number(edicao.repeticoes),
              carga: Number(edicao.carga) || 0,
              nota: edicao.nota || "",
            },
            { merge: true }
          ),
          5000
        );
        const maquinaDocRef = doc(
          db,
          "utilizadores",
          utilizadorId,
          edicao.colecaoPasta,
          edicao.maquinaId
        );
        await comTimeout(
          setDoc(
            maquinaDocRef,
            { atualizadoEm: serverTimestamp() },
            { merge: true }
          ),
          5000
        );
        edicoesEnviadas.add(edicao.chaveUnica);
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
    }

    if (edicoesEnviadas.size > 0) {
      const edicoesMaisRecentes = await lerJsonStorage(
        chaveFilaEdicoes(utilizadorId),
        []
      );
      const edicoesRestantes = edicoesMaisRecentes.filter(
        (e) => !edicoesEnviadas.has(e.chaveUnica)
      );
      await gravarJsonStorage(chaveFilaEdicoes(utilizadorId), edicoesRestantes);
    }

    const totalSincronizado = idsEnviados.size + edicoesEnviadas.size;
    if (totalSincronizado > 0) {
      notificarOuvintesLocais();
    }

    return totalSincronizado;
  } finally {
    aSincronizar = false;
  }
}

export function subscreverSeriesUtilizador(
  utilizadorId,
  aoReceberDados,
  aoOcorrerErro,
  aoAtualizarEstadoSync
) {
  if (!utilizadorId) return () => {};

  const seriesPorMaquina = new Map();
  const timestampsMaquinas = new Map();
  const maquinasEmFetch = new Map();
  const maquinasPendentesSync = new Set();
  const categoriasRecebidas = new Set();
  let totalMaquinasParaSync = 0;
  let maquinasConcluidasSync = 0;
  let seriesBaixadas = 0;
  let cacheCarregada = false;
  let versaoEmissao = 0;
  let timerEmissao = null;
  let timerCache = null;

  const emitirEstadoSync = () => {
    if (!aoAtualizarEstadoSync) return;
    const ativo = maquinasPendentesSync.size > 0;
    aoAtualizarEstadoSync({
      aSincronizarNuvem: ativo,
      concluidas: maquinasConcluidasSync,
      total: totalMaquinasParaSync,
      seriesBaixadas,
    });
    if (!ativo) {
      totalMaquinasParaSync = 0;
      maquinasConcluidasSync = 0;
      seriesBaixadas = 0;
    }
  };

  const agendarCacheLocal = (itensNuvem) => {
    if (timerCache) clearTimeout(timerCache);
    timerCache = setTimeout(() => {
      timerCache = null;
      gravarJsonStorage(chaveCacheLocal(utilizadorId), itensNuvem);
      gravarJsonStorage(
        chaveCacheMaquinas(utilizadorId),
        Object.fromEntries(timestampsMaquinas.entries())
      );
    }, 1000);
  };

  const garantirCacheCarregada = async () => {
    if (cacheCarregada) return;
    cacheCarregada = true;
    const [itensCache, mapaMaquinasCache] = await Promise.all([
      lerJsonStorage(chaveCacheLocal(utilizadorId), []),
      lerJsonStorage(chaveCacheMaquinas(utilizadorId), {}),
    ]);

    for (const [chave, ms] of Object.entries(mapaMaquinasCache || {})) {
      if (typeof ms === "number" && ms > 0) {
        timestampsMaquinas.set(chave, ms);
      }
    }

    for (const item of itensCache) {
      const colecaoPasta =
        item.colecaoPasta || (item.partilhado ? "partilhados" : item.categoria);
      const maquinaId = item.maquinaId || gerarIdMaquina(item.maquina);
      const chave = `${colecaoPasta}/${maquinaId}`;
      if (!seriesPorMaquina.has(chave)) {
        seriesPorMaquina.set(chave, []);
      }
      seriesPorMaquina.get(chave).push(item);
    }
  };

  const emitirCombinado = async () => {
    const versaoAtual = ++versaoEmissao;
    await garantirCacheCarregada();
    const [pendentes, edicoesPendentes] = await Promise.all([
      lerJsonStorage(chaveFilaPendente(utilizadorId), []),
      lerJsonStorage(chaveFilaEdicoes(utilizadorId), []),
    ]);
    if (versaoAtual !== versaoEmissao) return;

    const itensNuvem = [];
    for (const lista of seriesPorMaquina.values()) {
      itensNuvem.push(...lista);
    }

    if (categoriasRecebidas.size >= CATEGORIAS.length) {
      agendarCacheLocal(itensNuvem);
    }

    if (versaoAtual !== versaoEmissao) return;

    const mapaEdicoes = new Map(
      edicoesPendentes.map((e) => [e.chaveUnica, e])
    );

    const itensNuvemComEdicoes = itensNuvem.map((item) => {
      const colecaoPasta =
        item.colecaoPasta || (item.partilhado ? "partilhados" : item.categoria);
      const maquinaId = item.maquinaId || gerarIdMaquina(item.maquina);
      const chaveUnica = `${colecaoPasta}_${maquinaId}_${item.id}`;
      const edicao = mapaEdicoes.get(chaveUnica);
      if (!edicao) return item;
      return {
        ...item,
        repeticoes: edicao.repeticoes,
        carga: edicao.carga,
        nota: edicao.nota,
        pendenteSincronizacao: true,
      };
    });

    const timestampsNuvem = new Set(itensNuvem.map((i) => i.criadoEmMs));
    const pendentesVisiveis = pendentes
      .filter((p) => !timestampsNuvem.has(p.criadoEmMs))
      .map((p) => ({ ...p, pendenteSincronizacao: true }));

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
      ...pendentesVisiveis,
      ...itensNuvemComEdicoes,
    ].sort((a, b) => (b.criadoEmMs || 0) - (a.criadoEmMs || 0));

    aoReceberDados(combinados);
  };

  const agendarEmissao = () => {
    if (timerEmissao) clearTimeout(timerEmissao);
    timerEmissao = setTimeout(() => {
      timerEmissao = null;
      emitirCombinado();
    }, 60);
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
      async (catSnapshot) => {
        await garantirCacheCarregada();
        categoriasRecebidas.add(categoria);
        const chavesAtuais = new Set();

        for (const maquinaDoc of catSnapshot.docs) {
          const chave = `${categoria}/${maquinaDoc.id}`;
          chavesAtuais.add(chave);

          const atualizadoEmMs =
            maquinaDoc.data()?.atualizadoEm?.toMillis?.() || 0;
          const timestampEmCache = timestampsMaquinas.get(chave) || 0;
          const jaTemEmCache =
            seriesPorMaquina.has(chave) &&
            timestampEmCache > 0 &&
            timestampEmCache === atualizadoEmMs;

          if (jaTemEmCache) {
            continue;
          }

          if (maquinasEmFetch.get(chave) === atualizadoEmMs && atualizadoEmMs > 0) {
            continue;
          }

          maquinasEmFetch.set(chave, atualizadoEmMs);
          if (!maquinasPendentesSync.has(chave)) {
            maquinasPendentesSync.add(chave);
            totalMaquinasParaSync += 1;
            emitirEstadoSync();
          }
          const seriesRef = collection(
            db,
            "utilizadores",
            utilizadorId,
            categoria,
            maquinaDoc.id,
            "series"
          );

          getDocs(seriesRef)
            .then((seriesSnapshot) => {
              const lista = seriesSnapshot.docs.map((docSnap) => ({
                id: docSnap.id,
                maquinaId: maquinaDoc.id,
                ...docSnap.data(),
                pendenteSincronizacao: false,
              }));
              seriesPorMaquina.set(chave, lista);
              if (atualizadoEmMs > 0) {
                timestampsMaquinas.set(chave, atualizadoEmMs);
              }
              if (maquinasPendentesSync.delete(chave)) {
                maquinasConcluidasSync += 1;
                seriesBaixadas += lista.length;
                emitirEstadoSync();
              }
              agendarEmissao();
            })
            .catch((erro) => {
              maquinasEmFetch.delete(chave);
              if (maquinasPendentesSync.delete(chave)) {
                maquinasConcluidasSync += 1;
                emitirEstadoSync();
              }
              if (aoOcorrerErro) aoOcorrerErro(erro);
            });
        }

        for (const chave of Array.from(seriesPorMaquina.keys())) {
          if (chave.startsWith(`${categoria}/`) && !chavesAtuais.has(chave)) {
            seriesPorMaquina.delete(chave);
            timestampsMaquinas.delete(chave);
            maquinasEmFetch.delete(chave);
          }
        }

        agendarEmissao();
        if (!catSnapshot.metadata.fromCache) {
          sincronizarFilaPendente(utilizadorId);
        }
      },
      (erro) => {
        agendarEmissao();
        if (aoOcorrerErro) aoOcorrerErro(erro);
      }
    );
  });

  return () => {
    if (timerEmissao) clearTimeout(timerEmissao);
    if (timerCache) clearTimeout(timerCache);
    canceladoresCategorias.forEach((cancelar) => cancelar());
    ouvintesLocais.delete(ouvinteLocal);
    subscricaoAppState.remove();
    clearInterval(intervaloSync);
  };
}

let filaLocalLock = Promise.resolve();
let ultimoCriadoEmMs = 0;

export async function adicionarSerieTreino(
  utilizadorId,
  { categoria, maquina, repeticoes, carga = 0, nota = "", partilhado = false }
) {
  if (!utilizadorId) {
    throw new Error("Utilizador não autenticado.");
  }

  let resultado;
  const tarefa = filaLocalLock.then(async () => {
    const agoraRaw = Date.now();
    const agoraMs = agoraRaw <= ultimoCriadoEmMs ? ultimoCriadoEmMs + 1 : agoraRaw;
    ultimoCriadoEmMs = agoraMs;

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
    resultado = { id: localId, sincronizado: false };
  });

  filaLocalLock = tarefa.catch(() => {});
  await tarefa;

  // Tenta sincronizar em segundo plano sem bloquear a interface
  sincronizarFilaPendente(utilizadorId);

  return resultado;
}

export async function editarSerieTreino(
  utilizadorId,
  serie,
  { repeticoes, carga = 0, nota = "" }
) {
  if (!utilizadorId || !serie?.id) {
    throw new Error("Série inválida para edição.");
  }

  const novasReps = Number(repeticoes);
  const novaCarga = Number(carga) || 0;
  const novaNota = (nota || "").trim();

  if (String(serie.id).startsWith("local_")) {
    const filaAtual = await lerJsonStorage(chaveFilaPendente(utilizadorId), []);
    const novaFila = filaAtual.map((item) =>
      item.id === serie.id
        ? { ...item, repeticoes: novasReps, carga: novaCarga, nota: novaNota }
        : item
    );
    await gravarJsonStorage(chaveFilaPendente(utilizadorId), novaFila);
    notificarOuvintesLocais();
    sincronizarFilaPendente(utilizadorId);
    return;
  }

  const colecaoPasta =
    serie.colecaoPasta || (serie.partilhado ? "partilhados" : serie.categoria);
  const maquinaId = serie.maquinaId || gerarIdMaquina(serie.maquina);
  const chaveUnica = `${colecaoPasta}_${maquinaId}_${serie.id}`;

  const edicoesAtuais = await lerJsonStorage(
    chaveFilaEdicoes(utilizadorId),
    []
  );
  const filtradas = edicoesAtuais.filter((e) => e.chaveUnica !== chaveUnica);
  filtradas.push({
    chaveUnica,
    serieId: serie.id,
    colecaoPasta,
    maquinaId,
    repeticoes: novasReps,
    carga: novaCarga,
    nota: novaNota,
    atualizadoEmMs: Date.now(),
  });
  await gravarJsonStorage(chaveFilaEdicoes(utilizadorId), filtradas);
  notificarOuvintesLocais();
  sincronizarFilaPendente(utilizadorId);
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
  const chaveUnica = `${colecaoOuCategoria}_${maquinaId}_${serieId}`;
  const edicoesAtuais = await lerJsonStorage(
    chaveFilaEdicoes(utilizadorId),
    []
  );
  if (edicoesAtuais.some((e) => e.chaveUnica === chaveUnica)) {
    await gravarJsonStorage(
      chaveFilaEdicoes(utilizadorId),
      edicoesAtuais.filter((e) => e.chaveUnica !== chaveUnica)
    );
  }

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

  const maquinaDocRef = doc(
    db,
    "utilizadores",
    utilizadorId,
    colecaoOuCategoria,
    maquinaId
  );
  await setDoc(
    maquinaDocRef,
    { atualizadoEm: serverTimestamp() },
    { merge: true }
  );
}
