import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { erro: null };
  }

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  render() {
    if (this.state.erro) {
      return (
        <View style={estilos.contentor}>
          <Text style={estilos.titulo}>Ocorreu um erro inesperado</Text>
          <ScrollView style={estilos.caixaErro}>
            <Text style={estilos.textoErro}>
              {String(this.state.erro?.message || this.state.erro)}
            </Text>
            {this.state.erro?.stack ? (
              <Text style={estilos.stackErro}>
                {String(this.state.erro.stack).slice(0, 800)}
              </Text>
            ) : null}
          </ScrollView>
          <TouchableOpacity
            style={estilos.botao}
            onPress={() => this.setState({ erro: null })}
          >
            <Text style={estilos.textoBotao}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: "#14161B",
    padding: 24,
    justifyContent: "center",
  },
  titulo: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  caixaErro: {
    maxHeight: 320,
    backgroundColor: "#1E2128",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  textoErro: {
    color: "#FF6B6B",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  stackErro: {
    color: "#A1A7B5",
    fontSize: 11.5,
  },
  botao: {
    backgroundColor: "#635BFF",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoBotao: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
