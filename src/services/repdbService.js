import AsyncStorage from "@react-native-async-storage/async-storage";

export const REPDB_CATALOGO_URL =
  "https://raw.githubusercontent.com/RepDB/exercise-dataset/main/exercises.json";
export const REPDB_IMAGEM_BASE_URL =
  "https://raw.githubusercontent.com/RepDB/exercise-dataset/main/";

const CHAVE_CACHE_REPDB = "@replog_repdb_imagens_v1";

/**
 * Constrói o URL completo de uma imagem RepDB a partir do caminho relativo.
 */
export function construirUrlImagemRepDB(caminhoRelativo) {
  if (!caminhoRelativo) return null;
  if (caminhoRelativo.startsWith("http")) return caminhoRelativo;
  return `${REPDB_IMAGEM_BASE_URL}${caminhoRelativo.replace(/^\/+/, "")}`;
}

/**
 * Obtém o URL da imagem para um `repdbId` a partir do mapa em cache/API,
 * com fallback para o URL padrão `images/flat/<repdbId>-start.webp`.
 */
export function obterUrlImagemRepDB(repdbId, catalogoMapa = null) {
  if (catalogoMapa && catalogoMapa[repdbId]) {
    return catalogoMapa[repdbId];
  }
  return `${REPDB_IMAGEM_BASE_URL}images/flat/${repdbId}-start.webp`;
}

/**
 * Obtém o mapa `id -> url` a partir da cache local ou da API RepDB.
 */
export async function sincronizarCatalogoRepDB() {
  try {
    const cacheBruta = await AsyncStorage.getItem(CHAVE_CACHE_REPDB);
    if (cacheBruta) {
      return JSON.parse(cacheBruta);
    }
  } catch {
    // Ignorar falha de leitura da cache e tentar rede
  }

  try {
    const resposta = await fetch(REPDB_CATALOGO_URL);
    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}`);
    }
    const dados = await resposta.json();
    const lista = Array.isArray(dados?.exercises) ? dados.exercises : [];

    const mapa = {};
    for (const item of lista) {
      const caminho = item?.images?.flat?.start || item?.images?.flat?.main;
      if (item?.id && caminho) {
        mapa[item.id] = construirUrlImagemRepDB(caminho);
      }
    }

    await AsyncStorage.setItem(CHAVE_CACHE_REPDB, JSON.stringify(mapa));
    return mapa;
  } catch {
    return {};
  }
}
