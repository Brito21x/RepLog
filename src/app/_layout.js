import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CORES } from "../constants/tema";
import { AuthProvider, useAuth } from "../context/AuthContext";

function NavegadorRaiz() {
  const { utilizador, aCarregar } = useAuth();
  const segmentos = useSegments();
  const router = useRouter();
  const estadoNavegacao = useRootNavigationState();

  useEffect(() => {
    if (aCarregar || !estadoNavegacao?.key) return;

    const emRotaAutenticacao =
      segmentos[0] === "login" || segmentos[0] === "registo";

    if (!utilizador && !emRotaAutenticacao) {
      router.replace("/login");
    } else if (utilizador && emRotaAutenticacao) {
      router.replace("/");
    }
  }, [utilizador, aCarregar, segmentos, router, estadoNavegacao?.key]);

  if (aCarregar) {
    return (
      <View style={estilos.aCarregarContainer}>
        <ActivityIndicator size="large" color={CORES.primaria} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: CORES.fundo },
        animation: "slide_from_right",
      }}
    />
  );
}

export default function LayoutRaiz() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <NavegadorRaiz />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  aCarregarContainer: {
    flex: 1,
    backgroundColor: CORES.fundo,
    alignItems: "center",
    justifyContent: "center",
  },
});
