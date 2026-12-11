import { Ionicons } from "@expo/vector-icons";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SOMBRAS } from "../constants/tema";
import { useTema } from "../context/TemaContext";

export function ModalConfirmacao({
  visivel,
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  tipo = "perigo",
  aoCancelar,
  aoConfirmar,
}) {
  const { cores } = useTema();
  const ePerigo = tipo === "perigo";
  const corDestaque = ePerigo ? cores.perigo : cores.primaria;
  const corTextoConfirmar = ePerigo ? "#FFFFFF" : cores.textoPrimaria;
  const corFundoIcone = ePerigo ? cores.perigoSuave : cores.superficieSuave;
  const nomeIcone = ePerigo ? "trash-outline" : "log-out-outline";

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={aoCancelar}
    >
      <View style={estilos.fundo}>
        <View
          style={[
            estilos.cartao,
            { backgroundColor: cores.superficie, borderColor: cores.borda },
          ]}
        >
          <View style={[estilos.iconeWrap, { backgroundColor: corFundoIcone }]}>
            <Ionicons name={nomeIcone} size={24} color={corDestaque} />
          </View>

          <Text style={[estilos.titulo, { color: cores.textoPrincipal }]}>
            {titulo}
          </Text>
          {mensagem ? (
            <Text style={[estilos.mensagem, { color: cores.textoSecundario }]}>
              {mensagem}
            </Text>
          ) : null}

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
              activeOpacity={0.8}
            >
              <Text
                style={[estilos.textoCancelar, { color: cores.textoPrincipal }]}
              >
                {textoCancelar}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[estilos.botaoConfirmar, { backgroundColor: corDestaque }]}
              onPress={aoConfirmar}
              activeOpacity={0.85}
            >
              <Text
                style={[estilos.textoConfirmar, { color: corTextoConfirmar }]}
              >
                {textoConfirmar}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(24, 26, 32, 0.48)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  cartao: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 26,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    ...SOMBRAS.cartao,
  },
  iconeWrap: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  titulo: {
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  mensagem: {
    marginTop: 6,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  linhaBotoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
    width: "100%",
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
  botaoConfirmar: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  textoConfirmar: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
