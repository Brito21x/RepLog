import { Ionicons } from "@expo/vector-icons";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CORES, SOMBRAS } from "../constantes/tema";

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
  const ePerigo = tipo === "perigo";
  const corDestaque = ePerigo ? CORES.perigo : CORES.primaria;
  const corFundoIcone = ePerigo ? CORES.perigoSuave : CORES.superficieSuave;
  const nomeIcone = ePerigo ? "trash-outline" : "log-out-outline";

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={aoCancelar}
    >
      <View style={estilos.fundo}>
        <View style={estilos.cartao}>
          <View style={[estilos.iconeWrap, { backgroundColor: corFundoIcone }]}>
            <Ionicons name={nomeIcone} size={24} color={corDestaque} />
          </View>

          <Text style={estilos.titulo}>{titulo}</Text>
          {mensagem ? <Text style={estilos.mensagem}>{mensagem}</Text> : null}

          <View style={estilos.linhaBotoes}>
            <TouchableOpacity
              style={estilos.botaoCancelar}
              onPress={aoCancelar}
              activeOpacity={0.8}
            >
              <Text style={estilos.textoCancelar}>{textoCancelar}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[estilos.botaoConfirmar, { backgroundColor: corDestaque }]}
              onPress={aoConfirmar}
              activeOpacity={0.85}
            >
              <Text style={estilos.textoConfirmar}>{textoConfirmar}</Text>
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
    backgroundColor: CORES.superficie,
    borderRadius: 26,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: CORES.borda,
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
    color: CORES.textoPrincipal,
    textAlign: "center",
  },
  mensagem: {
    marginTop: 6,
    fontSize: 14,
    color: CORES.textoSecundario,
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
    backgroundColor: CORES.superficieSuave,
    borderWidth: 1,
    borderColor: CORES.borda,
    alignItems: "center",
    justifyContent: "center",
  },
  textoCancelar: {
    fontSize: 15,
    fontWeight: "700",
    color: CORES.textoPrincipal,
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
