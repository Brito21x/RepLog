import { useState } from "react";
import { Alert } from "react-native";
import { entrarComEmail, traduzirErroAuth } from "../../services/authService";

export function useLogin() {
  const [email, setEmail] = useState("");
  const [palavraPasse, setPalavraPasse] = useState("");
  const [aAutenticar, setAAutenticar] = useState(false);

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

  return {
    email,
    setEmail,
    palavraPasse,
    setPalavraPasse,
    aAutenticar,
    entrar,
  };
}
