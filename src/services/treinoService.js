import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebaseConfig";

export function subscreverSeriesUtilizador(
  utilizadorId,
  aoReceberDados,
  aoOcorrerErro
) {
  if (!utilizadorId) return () => {};

  const seriesRef = collection(db, "users", utilizadorId, "sets");
  const consulta = query(seriesRef, orderBy("createdAtMs", "desc"));

  return onSnapshot(
    consulta,
    (snapshot) => {
      const itens = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      aoReceberDados(itens);
    },
    (erro) => {
      if (aoOcorrerErro) aoOcorrerErro(erro);
    }
  );
}

export async function adicionarSerieTreino(
  utilizadorId,
  { categoria, maquina, repeticoes, carga = 0, nota = "" }
) {
  if (!utilizadorId) {
    throw new Error("Utilizador não autenticado.");
  }

  const seriesRef = collection(db, "users", utilizadorId, "sets");
  const agoraMs = Date.now();

  const docRef = await addDoc(seriesRef, {
    category: categoria,
    machine: maquina.trim(),
    reps: Number(repeticoes),
    weight: Number(carga) || 0,
    note: nota.trim(),
    createdAtMs: agoraMs,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function apagarSerieTreino(utilizadorId, serieId) {
  if (!utilizadorId || !serieId) return;
  const serieDocRef = doc(db, "users", utilizadorId, "sets", serieId);
  await deleteDoc(serieDocRef);
}
