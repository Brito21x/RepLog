import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CORES } from "../constantes/tema";

export function Input({
  etiqueta,
  valor,
  aoAlterarTexto,
  placeholder,
  tipoTeclado = "default",
  secureTextEntry = false,
  estiloContainer,
  estiloInput,
  ...rest
}) {
  const [mostrarTexto, setMostrarTexto] = useState(false);
  const ocultar = secureTextEntry && !mostrarTexto;

  return (
    <View style={[estilos.contentor, estiloContainer]}>
      {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
      <View style={estilos.caixaInput}>
        <TextInput
          style={[
            estilos.input,
            secureTextEntry && estilos.inputComIcone,
            estiloInput,
          ]}
          value={valor}
          onChangeText={aoAlterarTexto}
          placeholder={placeholder}
          placeholderTextColor={CORES.textoSuave}
          keyboardType={tipoTeclado}
          secureTextEntry={ocultar}
          {...rest}
        />
        {secureTextEntry ? (
          <TouchableOpacity
            style={estilos.botaoOlho}
            onPress={() => setMostrarTexto((v) => !v)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={mostrarTexto ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={CORES.textoSecundario}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contentor: {
    width: "100%",
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: "700",
    color: CORES.textoPrincipal,
    marginBottom: 6,
    marginTop: 10,
  },
  caixaInput: {
    position: "relative",
    justifyContent: "center",
  },
  input: {
    backgroundColor: CORES.superficieSuave,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: CORES.textoPrincipal,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  inputComIcone: {
    paddingRight: 46,
  },
  botaoOlho: {
    position: "absolute",
    right: 12,
    height: 36,
    width: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
