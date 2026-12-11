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
import { BannerSyncNuvem } from "../components/BannerSyncNuvem";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { SeriesProvider } from "../context/SeriesContext";
import { TemaProvider, useTema } from "../context/TemaContext";

function NavegadorRaiz() {
  const { utilizador, aCarregar } = useAuth();
  const { cores, modoEscuro, temaCarregado } = useTema();
  const segmentos = useSegments();
  const router = useRouter();
  const estadoNavegacao = useRootNavigationState();

  useEffect(() => {
    if (aCarregar || !temaCarregado || !estadoNavegacao?.key) return;

    const emRotaAutenticacao =
      segmentos[0] === "login" || segmentos[0] === "registo";

    if (!utilizador && !emRotaAutenticacao) {
      router.replace("/login");
    } else if (utilizador && emRotaAutenticacao) {
      router.replace("/");
    }
  }, [utilizador, aCarregar, temaCarregado, segmentos, router, estadoNavegacao?.key]);

  if (aCarregar || !temaCarregado) {
    return (
      <View
        style={[estilos.aCarregarContainer, { backgroundColor: cores.fundo }]}
      >
        <ActivityIndicator size="large" color={cores.primaria} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={modoEscuro ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: cores.fundo },
          animation: "slide_from_right",
        }}
      />
      <BannerSyncNuvem />
    </>
  );
}

export default function LayoutRaiz() {
  return (
    <SafeAreaProvider>
      <TemaProvider>
        <AuthProvider>
          <SeriesProvider>
            <ErrorBoundary>
              <NavegadorRaiz />
            </ErrorBoundary>
          </SeriesProvider>
        </AuthProvider>
      </TemaProvider>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  aCarregarContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
