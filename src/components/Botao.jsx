import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { CORES, SOMBRAS } from "../constants/tema";
import { useTema } from "../context/TemaContext";

export function Botao({
  titulo,
  onPress,
  icone,
  corFundo,
  corTexto,
  aCarregar = false,
  desativado = false,
  estilo,
}) {
  const { cores } = useTema();
  const fundoFinal = corFundo ?? cores.primaria;
  const textoFinal = corTexto ?? cores.textoPrimaria;

  return (
    <TouchableOpacity
      style={[
        estilos.botao,
        { backgroundColor: fundoFinal },
        (desativado || aCarregar) && estilos.desativado,
        estilo,
      ]}
      onPress={onPress}
      disabled={desativado || aCarregar}
      activeOpacity={0.85}
    >
      {aCarregar ? (
        <ActivityIndicator color={textoFinal} />
      ) : (
        <>
          {icone ? (
            <Ionicons
              name={icone}
              size={20}
              color={textoFinal}
              style={estilos.icone}
            />
          ) : null}
          <Text style={[estilos.texto, { color: textoFinal }]}>{titulo}</Text>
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
