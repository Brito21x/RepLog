import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { CORES, SOMBRAS } from "../constantes/tema";

export function Botao({
  titulo,
  onPress,
  icone,
  corFundo = CORES.primaria,
  corTexto = CORES.textoPrimaria,
  aCarregar = false,
  desativado = false,
  estilo,
}) {
  return (
    <TouchableOpacity
      style={[
        estilos.botao,
        { backgroundColor: corFundo },
        (desativado || aCarregar) && estilos.desativado,
        estilo,
      ]}
      onPress={onPress}
      disabled={desativado || aCarregar}
      activeOpacity={0.85}
    >
      {aCarregar ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <>
          {icone ? (
            <Ionicons
              name={icone}
              size={20}
              color={corTexto}
              style={estilos.icone}
            />
          ) : null}
          <Text style={[estilos.texto, { color: corTexto }]}>{titulo}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const estilos = StyleSheet.create({
  botao: {
    height: 54,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    ...SOMBRAS.suave,
  },
  desativado: {
    opacity: 0.7,
  },
  icone: {
    marginRight: 9,
  },
  texto: {
    fontSize: 16,
    fontWeight: "700",
  },
});
