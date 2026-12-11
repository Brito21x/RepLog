import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTema } from "../context/TemaContext";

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
  const { cores } = useTema();
  const [mostrarTexto, setMostrarTexto] = useState(false);
  const ocultar = secureTextEntry && !mostrarTexto;

  return (
    <View style={[estilos.contentor, estiloContainer]}>
      {etiqueta ? (
        <Text style={[estilos.etiqueta, { color: cores.textoPrincipal }]}>
          {etiqueta}
        </Text>
      ) : null}
      <View style={estilos.caixaInput}>
        <TextInput
          style={[
            estilos.input,
            {
              backgroundColor: cores.superficieSuave,
              color: cores.textoPrincipal,
              borderColor: cores.borda,
            },
            secureTextEntry && estilos.inputComIcone,
            estiloInput,
          ]}
          value={valor}
          onChangeText={aoAlterarTexto}
          placeholder={placeholder}
          placeholderTextColor={cores.textoSuave}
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
              color={cores.textoSecundario}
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
    marginBottom: 6,
    marginTop: 10,
  },
  caixaInput: {
    position: "relative",
    justifyContent: "center",
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    borderWidth: 1,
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
