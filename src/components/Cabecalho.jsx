import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CORES, SOMBRAS } from "../constantes/tema";

export function Cabecalho({
  titulo,
  corPonto,
  iconeDireita,
  aoPressionarDireita,
}) {
  const router = useRouter();

  return (
    <View style={estilos.cabecalho}>
      <TouchableOpacity
        style={estilos.botaoIcone}
        onPress={() => router.back()}
        activeOpacity={0.75}
      >
        <Ionicons name="arrow-back" size={20} color={CORES.textoPrincipal} />
      </TouchableOpacity>

      <View style={estilos.centro}>
        {corPonto ? (
          <View style={[estilos.ponto, { backgroundColor: corPonto }]} />
        ) : null}
        <Text style={estilos.titulo} numberOfLines={1}>
          {titulo}
        </Text>
      </View>

      {iconeDireita && aoPressionarDireita ? (
        <TouchableOpacity
          style={estilos.botaoIcone}
          onPress={aoPressionarDireita}
          activeOpacity={0.75}
        >
          <Ionicons name={iconeDireita} size={20} color={CORES.textoPrincipal} />
        </TouchableOpacity>
      ) : (
        <View style={estilos.espacador} />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  botaoIcone: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
    alignItems: "center",
    justifyContent: "center",
    ...SOMBRAS.suave,
  },
  centro: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: "65%",
  },
  ponto: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  titulo: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  espacador: {
    width: 42,
  },
});
