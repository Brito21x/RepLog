import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "./firebaseConfig";

export function observarEstadoAutenticacao(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function entrarComEmail(email, palavraPasse) {
  return signInWithEmailAndPassword(auth, email.trim(), palavraPasse);
}

export async function registarComEmail(nome, email, palavraPasse) {
  const credencial = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    palavraPasse
  );
  if (nome && nome.trim()) {
    await updateProfile(credencial.user, {
      displayName: nome.trim(),
    });
  }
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
