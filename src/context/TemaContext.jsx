import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import { CORES_CLARO, CORES_ESCURO } from "../constants/tema";

const CHAVE_TEMA = "@replog_modo_escuro_v1";

const TemaContext = createContext({
  modoEscuro: false,
  cores: CORES_CLARO,
  temaCarregado: false,
  alternarModoEscuro: async () => {},
});

export function TemaProvider({ children }) {
  const [modoEscuro, setModoEscuro] = useState(false);
  const [temaCarregado, setTemaCarregado] = useState(false);

  useEffect(() => {
    let ativo = true;
    AsyncStorage.getItem(CHAVE_TEMA)
      .then((valor) => {
        if (ativo && valor === "true") {
          setModoEscuro(true);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (ativo) setTemaCarregado(true);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const alternarModoEscuro = async () => {
    const proximo = !modoEscuro;
    setModoEscuro(proximo);
    try {
      await AsyncStorage.setItem(CHAVE_TEMA, proximo ? "true" : "false");
    } catch {
      // Ignorar falha pontual ao gravar preferência
    }
  };

  const cores = modoEscuro ? CORES_ESCURO : CORES_CLARO;

  return (
    <TemaContext.Provider
      value={{
        modoEscuro,
        cores,
        temaCarregado,
        alternarModoEscuro,
      }}
    >
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  return useContext(TemaContext);
}
