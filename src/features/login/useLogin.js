import { useState } from "react";
import { Alert } from "react-native";
import {
  entrarComEmail,
  entrarComGoogleNativo,
  traduzirErroAuth,
} from "../../services/authService";

export function useLogin() {
  const [email, setEmail] = useState("");
  const [palavraPasse, setPalavraPasse] = useState("");
  const [aAutenticar, setAAutenticar] = useState(false);
  const [aAutenticarGoogle, setAAutenticarGoogle] = useState(false);

  const entrar = async () => {
    if (!email.trim() || !palavraPasse) {
      Alert.alert(
        "Campos em falta",
        "Preenche o e-mail e a palavra-passe para entrar."
      );
      return;
    }

    try {
      setAAutenticar(true);
      await entrarComEmail(email, palavraPasse);
    } catch (erro) {
      Alert.alert("Erro ao entrar", traduzirErroAuth(erro));
    } finally {
      setAAutenticar(false);
    }
  };

  const entrarComGoogle = async () => {
    try {
      setAAutenticarGoogle(true);
      await entrarComGoogleNativo();
    } catch (erro) {
      const mensagem = traduzirErroAuth(erro);
      if (mensagem) {
        Alert.alert("Erro no login Google", mensagem);
      }
    } finally {
      setAAutenticarGoogle(false);
    }
  };

  return {
    email,
    setEmail,
    palavraPasse,
    setPalavraPasse,
    aAutenticar,
    aAutenticarGoogle,
    entrar,
    entrarComGoogle,
  };
}
