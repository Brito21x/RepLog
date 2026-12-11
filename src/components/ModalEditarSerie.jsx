import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SOMBRAS } from "../constants/tema";
import { useTema } from "../context/TemaContext";
import { Input } from "./Input";

export function ModalEditarSerie({
  visivel,
  serie,
  aGuardar = false,
  aoCancelar,
  aoGuardar,
}) {
  const { cores } = useTema();
  const [repeticoes, setRepeticoes] = useState("");
  const [carga, setCarga] = useState("");
  const [nota, setNota] = useState("");

  useEffect(() => {
    if (serie) {
      setRepeticoes(String(serie.repeticoes ?? ""));
      setCarga(String(serie.carga ?? "0"));
      setNota(serie.nota || "");
    }
  }, [serie]);

  const confirmar = () => {
    aoGuardar({
      repeticoes,
      carga,
      nota,
    });
  };

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={aoCancelar}
    >
      <KeyboardAvoidingView
        style={estilos.fundo}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            estilos.cartao,
            { backgroundColor: cores.superficie, borderColor: cores.borda },
          ]}
        >
          <View style={estilos.topo}>
            <View
              style={[
                estilos.iconeWrap,
                { backgroundColor: cores.superficieSuave },
              ]}
            >
              <Ionicons
                name="create-outline"
                size={22}
                color={cores.textoPrincipal}
              />
            </View>
            <View style={estilos.topoTexto}>
              <Text style={[estilos.titulo, { color: cores.textoPrincipal }]}>
                Editar série
              </Text>
              {serie?.maquina ? (
                <Text
                  style={[estilos.subtitulo, { color: cores.textoSecundario }]}
                  numberOfLines={1}
                >
                  {serie.maquina}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={estilos.linhaCampos}>
            <View style={estilos.campoMetade}>
              <Text
                style={[estilos.etiqueta, { color: cores.textoPrincipal }]}
              >
                Repetições
              </Text>
              <TextInput
                style={[
                  estilos.entrada,
                  {
                    backgroundColor: cores.superficieSuave,
                    borderColor: cores.borda,
                    color: cores.textoPrincipal,
                  },
                ]}
                value={repeticoes}
                onChangeText={setRepeticoes}
                keyboardType="numeric"
                selectTextOnFocus
              />
            </View>

            <View style={estilos.campoMetade}>
              <Text
                style={[estilos.etiqueta, { color: cores.textoPrincipal }]}
              >
                Carga (kg)
              </Text>
              <TextInput
                style={[
                  estilos.entrada,
                  {
                    backgroundColor: cores.superficieSuave,
                    borderColor: cores.borda,
                    color: cores.textoPrincipal,
                  },
                ]}
                value={carga}
                onChangeText={setCarga}
                keyboardType="decimal-pad"
                selectTextOnFocus
              />
            </View>
          </View>

          <Input
            etiqueta="Nota (opcional)"
            valor={nota}
            aoAlterarTexto={setNota}
            placeholder="Ex: Última série até à falha"
          />

          <View style={estilos.linhaBotoes}>
            <TouchableOpacity
              style={[
                estilos.botaoCancelar,
                {
                  backgroundColor: cores.superficieSuave,
                  borderColor: cores.borda,
                },
              ]}
              onPress={aoCancelar}
              disabled={aGuardar}
              activeOpacity={0.8}
            >
              <Text
                style={[estilos.textoCancelar, { color: cores.textoPrincipal }]}
              >
                Cancelar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                estilos.botaoGuardar,
                { backgroundColor: cores.primaria },
              ]}
              onPress={confirmar}
              disabled={aGuardar}
              activeOpacity={0.85}
            >
              <Text
                style={[estilos.textoGuardar, { color: cores.textoPrimaria }]}
              >
                Guardar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(17, 19, 23, 0.56)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  cartao: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    ...SOMBRAS.cartao,
  },
  topo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  iconeWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  topoTexto: {
    flex: 1,
  },
  titulo: {
    fontSize: 18,
    fontWeight: "800",
  },
  subtitulo: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: "600",
  },
  linhaCampos: {
    flexDirection: "row",
    gap: 12,
  },
  campoMetade: {
    flex: 1,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  entrada: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  linhaBotoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  botaoCancelar: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  textoCancelar: {
    fontSize: 15,
    fontWeight: "700",
  },
  botaoGuardar: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  textoGuardar: {
    fontSize: 15,
    fontWeight: "700",
  },
});
