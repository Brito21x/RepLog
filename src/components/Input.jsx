import { StyleSheet, Text, TextInput, View } from "react-native";
import { CORES } from "../constantes/tema";

export function Input({
  etiqueta,
  valor,
  aoAlterarTexto,
  placeholder,
  tipoTeclado = "default",
  estiloContainer,
  estiloInput,
  ...rest
}) {
  return (
    <View style={[estilos.contentor, estiloContainer]}>
      {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
      <TextInput
        style={[estilos.input, estiloInput]}
        value={valor}
        onChangeText={aoAlterarTexto}
        placeholder={placeholder}
        placeholderTextColor={CORES.textoSuave}
        keyboardType={tipoTeclado}
        {...rest}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contentor: {
    width: "100%",
  },
  etiqueta: {
    fontSize: 12.5,
    fontWeight: "700",
    color: CORES.textoSecundario,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: CORES.superficieSuave,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    color: CORES.textoPrincipal,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
});
