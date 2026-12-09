import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

export function observarEstadoAutenticacao(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function guardarPerfilUtilizador(utilizador, nomeExplicito) {
  if (!utilizador?.uid) return;
  const nomeFinal =
    (nomeExplicito && nomeExplicito.trim()) ||
    utilizador.displayName ||
    (utilizador.email ? utilizador.email.split("@")[0] : "Atleta");

  try {
    await setDoc(
      doc(db, "utilizadores", utilizador.uid),
      {
        nome: nomeFinal,
        email: utilizador.email || "",
        atualizadoEm: Timestamp.now(),
      },
      { merge: true }
    );
  } catch {
    // Não bloquear o login se o Firestore estiver offline
  }
}

export async function entrarComEmail(email, palavraPasse) {
  const credencial = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    palavraPasse
  );
  await guardarPerfilUtilizador(credencial.user);
  return credencial;
}

export async function registarComEmail(nome, email, palavraPasse) {
  const credencial = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    palavraPasse
  );
  const nomeLimpo = nome ? nome.trim() : "";
  if (nomeLimpo) {
    await updateProfile(credencial.user, {
      displayName: nomeLimpo,
    });
    await credencial.user.reload();
  }
  await guardarPerfilUtilizador(credencial.user, nomeLimpo);
  return credencial;
}

export async function terminarSessaoFirebase() {
  return signOut(auth);
}

export function traduzirErroAuth(erro) {
  const codigo = erro?.code || "";
  switch (codigo) {
    case "auth/invalid-email":
      return "O endereço de e-mail não é válido.";
    case "auth/user-disabled":
      return "Esta conta foi desativada.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "E-mail ou palavra-passe incorretos.";
    case "auth/email-already-in-use":
      return "Já existe uma conta registada com este e-mail.";
    case "auth/weak-password":
      return "A palavra-passe deve ter pelo menos 6 caracteres.";
    case "auth/too-many-requests":
      return "Demasiadas tentativas. Tenta novamente dentro de momentos.";
    default:
      return erro?.message || "Ocorreu um erro na autenticação.";
  }
}
