import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import {
  subscreverSeriesUtilizador,
  traduzirErroFirestore,
} from "../services/treinoService";
import { useAuth } from "./AuthContext";

const ESTADO_SYNC_INICIAL = {
  aSincronizarNuvem: false,
  concluidas: 0,
  total: 0,
  seriesBaixadas: 0,
};

const SeriesContext = createContext({
  series: [],
  estadoSync: ESTADO_SYNC_INICIAL,
});

export function SeriesProvider({ children }) {
  const { utilizador } = useAuth();
  const [series, setSeries] = useState([]);
  const [estadoSync, setEstadoSync] = useState(ESTADO_SYNC_INICIAL);

  useEffect(() => {
    if (!utilizador?.uid) {
      setSeries([]);
      setEstadoSync(ESTADO_SYNC_INICIAL);
      return;
    }

    const cancelar = subscreverSeriesUtilizador(
      utilizador.uid,
      setSeries,
      (erro) => {
        Alert.alert("Erro de ligação", traduzirErroFirestore(erro));
      },
      setEstadoSync
    );

    return cancelar;
  }, [utilizador?.uid]);

  return (
    <SeriesContext.Provider value={{ series, estadoSync }}>
      {children}
    </SeriesContext.Provider>
  );
}

export function useSeries() {
  return useContext(SeriesContext);
}
