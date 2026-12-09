import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "";

function obterGoogleSignin() {
  try {
    const modulo = require("@react-native-google-signin/google-signin");
    if (googleWebClientId && modulo?.GoogleSignin) {
      modulo.GoogleSignin.configure({ webClientId: googleWebClientId });
    }
    return modulo;
  } catch {
    return null;
  }
}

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

export async function entrarComGoogleNativo() {
  if (!googleWebClientId) {
    throw new Error(
      "EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID em falta no ficheiro .env."
    );
  }

  const moduloGoogle = obterGoogleSignin();
  if (!moduloGoogle?.GoogleSignin) {
    throw new Error(
      "O login com o Google nativo só funciona no APK da app (preview/development). No Expo Go, entra com e-mail e palavra-passe."
    );
  }

  const { GoogleSignin } = moduloGoogle;
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const resposta = await GoogleSignin.signIn();
  const idToken = resposta?.data?.idToken || resposta?.idToken;

  if (!idToken) {
    return null; // Utilizador cancelou
  }

  const credencialGoogle = GoogleAuthProvider.credential(idToken);
  const credencialFirebase = await signInWithCredential(auth, credencialGoogle);
  await guardarPerfilUtilizador(credencialFirebase.user);
  return credencialFirebase;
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
  try {
    const moduloGoogle = obterGoogleSignin();
    if (moduloGoogle?.GoogleSignin) {
      await moduloGoogle.GoogleSignin.signOut();
    }
  } catch {
    // Ignorar caso não tenha entrado com Google
  }
  return signOut(auth);
}

export function traduzirErroAuth(erro) {
  const codigo = erro?.code || "";
  const moduloGoogle = obterGoogleSignin();
  const statusCodes = moduloGoogle?.statusCodes || {};

  if (codigo && codigo === statusCodes.SIGN_IN_CANCELLED) {
    return "";
  }
  if (codigo && codigo === statusCodes.IN_PROGRESS) {
    return "O início de sessão com o Google já está em curso.";
  }
  if (codigo && codigo === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    return "Os serviços Google Play não estão disponíveis neste dispositivo.";
  }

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
