import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SOMBRAS } from "../constants/tema";
import { useSeries } from "../context/SeriesContext";
import { useTema } from "../context/TemaContext";

export function BannerSyncNuvem() {
  const { estadoSync } = useSeries();
  const { cores } = useTema();
  const insets = useSafeAreaInsets();
  const estilos = useMemo(() => criarEstilos(cores), [cores]);

  if (!estadoSync?.aSincronizarNuvem || estadoSync.total <= 1) {
    return null;
  }

  const progresso = Math.min(
    100,
    Math.round((estadoSync.concluidas / estadoSync.total) * 100)
  );
  const faltam = Math.max(0, estadoSync.total - estadoSync.concluidas);

  return (
    <View
      pointerEvents="none"
      style={[estilos.contentorFlutuante, { bottom: Math.max(insets.bottom, 14) + 10 }]}
    >
      <View style={estilos.cartao}>
        <View style={estilos.linhaTopo}>
          <Ionicons
            name="cloud-download-outline"
            size={16}
            color={cores.primaria}
          />
          <Text style={estilos.titulo} numberOfLines={1}>
            A transferir treinos ({estadoSync.concluidas}/{estadoSync.total})
          </Text>
          <Text style={estilos.percentagem}>{progresso}%</Text>
        </View>

        <View style={estilos.barraFundo}>
          <View style={[estilos.barraPreenchida, { width: `${progresso}%` }]} />
        </View>

        <Text style={estilos.subtitulo}>
          {faltam === 1
            ? "Falta 1 máquina"
            : `Faltam ${faltam} máquinas`}{" "}
          • {estadoSync.seriesBaixadas} séries guardadas localmente
        </Text>
      </View>
    </View>
  );
}

function criarEstilos(CORES) {
  return StyleSheet.create({
    contentorFlutuante: {
      position: "absolute",
      left: 16,
      right: 16,
      zIndex: 50,
    },
    cartao: {
      backgroundColor: CORES.superficie,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderWidth: 1,
      borderColor: CORES.borda,
      ...SOMBRAS.media,
    },
    linhaTopo: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    titulo: {
      flex: 1,
      fontSize: 13,
      fontWeight: "700",
      color: CORES.textoPrincipal,
    },
    percentagem: {
      fontSize: 12.5,
      fontWeight: "800",
      color: CORES.primaria,
    },
    barraFundo: {
      height: 5,
      borderRadius: 999,
      backgroundColor: CORES.superficieSuave,
      overflow: "hidden",
      marginTop: 8,
      marginBottom: 6,
    },
    barraPreenchida: {
      height: "100%",
      borderRadius: 999,
      backgroundColor: CORES.primaria,
    },
    subtitulo: {
      fontSize: 11.5,
      fontWeight: "600",
      color: CORES.textoSecundario,
    },
  });
}
