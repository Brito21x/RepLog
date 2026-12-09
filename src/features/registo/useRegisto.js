import { useState } from "react";
import { Alert } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { registarComEmail, traduzirErroAuth } from "../../services/authService";

export function useRegisto() {
  const { atualizarUtilizador } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [palavraPasse, setPalavraPasse] = useState("");
  const [confirmarPalavraPasse, setConfirmarPalavraPasse] = useState("");
  const [aRegistar, setARegistar] = useState(false);

  const registar = async () => {
    if (!nome.trim() || !email.trim() || !palavraPasse) {
      Alert.alert(
        "Campos em falta",
        "Preenche o nome, o e-mail e a palavra-passe."
      );
      return;
    }

    if (palavraPasse.length < 6) {
      Alert.alert(
        "Palavra-passe curta",
        "A palavra-passe deve ter pelo menos 6 caracteres."
      );
      return;
    }

    if (palavraPasse !== confirmarPalavraPasse) {
      Alert.alert(
        "Palavras-passe diferentes",
        "A confirmação não coincide com a palavra-passe."
      );
      return;
    }

    try {
      setARegistar(true);
      await registarComEmail(nome, email, palavraPasse);
      atualizarUtilizador();
    } catch (erro) {
      Alert.alert("Erro ao criar conta", traduzirErroAuth(erro));
    } finally {
      setARegistar(false);
    }
  };

  return {
    nome,
    setNome,
    email,
    setEmail,
    palavraPasse,
    setPalavraPasse,
    confirmarPalavraPasse,
    setConfirmarPalavraPasse,
    aRegistar,
    registar,
  };
}
