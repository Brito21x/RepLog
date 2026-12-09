import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import {
  observarEstadoAutenticacao,
  terminarSessaoFirebase,
} from "../services/authService";
import { auth } from "../services/firebaseConfig";

const AuthContext = createContext({
  utilizador: null,
  aCarregar: true,
  atualizarUtilizador: () => {},
  terminarSessao: async () => {},
});

export function AuthProvider({ children }) {
  const [utilizador, setUtilizador] = useState(null);
  const [aCarregar, setACarregar] = useState(true);

  useEffect(() => {
    const cancelarSubscricao = observarEstadoAutenticacao((userFirebase) => {
      setUtilizador(userFirebase);
      setACarregar(false);
    });
    return cancelarSubscricao;
  }, []);

  const atualizarUtilizador = () => {
    if (auth.currentUser) {
      const copia = Object.assign(
        Object.create(Object.getPrototypeOf(auth.currentUser)),
        auth.currentUser
      );
      setUtilizador(copia);
    }
  };

  const terminarSessao = async () => {
    try {
      await terminarSessaoFirebase();
    } catch (erro) {
      Alert.alert("Erro", erro?.message || "Não foi possível terminar a sessão.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        utilizador,
        aCarregar,
        atualizarUtilizador,
        terminarSessao,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
