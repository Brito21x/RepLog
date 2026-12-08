import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CORES } from "../constantes/tema";
import { AuthProvider, useAuth } from "../context/AuthContext";

function NavegadorRaiz() {
  const { utilizador, aCarregar } = useAuth();
  const segmentos = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (aCarregar) return;

    const emRotaAutenticacao =
      segmentos[0] === "entrar" || segmentos[0] === "registar";

    if (!utilizador && !emRotaAutenticacao) {
      router.replace("/entrar");
    } else if (utilizador && emRotaAutenticacao) {
      router.replace("/");
    }
  }, [utilizador, aCarregar, segmentos, router]);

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
