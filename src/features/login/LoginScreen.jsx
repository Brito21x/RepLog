import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao } from "../../components/Botao";
import { Input } from "../../components/Input";
import { SOMBRAS } from "../../constants/tema";
import { useTema } from "../../context/TemaContext";
import { useLogin } from "./useLogin";

export default function LoginScreen() {
  const router = useRouter();
  const { cores } = useTema();
  const estilos = useMemo(() => criarEstilos(cores), [cores]);
  const [modalSobreVisivel, setModalSobreVisivel] = useState(false);
  const {
    email,
    setEmail,
    palavraPasse,
    setPalavraPasse,
    aAutenticar,
    aAutenticarGoogle,
    entrar,
    entrarComGoogle,
  } = useLogin();

  return (
    <SafeAreaView style={estilos.contentor}>
      <View style={estilos.barraTopo}>
        <TouchableOpacity
          style={estilos.botaoInfo}
          onPress={() => setModalSobreVisivel(true)}
          activeOpacity={0.75}
        >
          <Ionicons
            name="information-circle-outline"
            size={22}
            color={cores.textoPrincipal}
          />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={estilos.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={estilos.topo}>
            <Image
              source={require("../../../assets/logo.png")}
              style={estilos.logoImagem}
              resizeMode="cover"
            />
            <Text style={estilos.titulo}>RepLog</Text>
            <Text style={estilos.subtitulo}>
              Inicia sessão para registares os teus treinos.
            </Text>
          </View>

          <View style={estilos.cartao}>
            <Input
              etiqueta="E-mail"
              valor={email}
              aoAlterarTexto={setEmail}
              placeholder="nome@exemplo.com"
              tipoTeclado="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Input
              etiqueta="Palavra-passe"
              valor={palavraPasse}
              aoAlterarTexto={setPalavraPasse}
              placeholder="A tua palavra-passe"
              secureTextEntry
              autoCapitalize="none"
            />

            <Botao
              titulo="Entrar"
              onPress={entrar}
              aCarregar={aAutenticar}
              desativado={aAutenticarGoogle}
              estilo={estilos.botaoEntrar}
            />

            <View style={estilos.divisorLinha}>
              <View style={estilos.divisorTraco} />
              <Text style={estilos.divisorTexto}>ou</Text>
              <View style={estilos.divisorTraco} />
            </View>

            <Botao
              titulo="Continuar com o Google"
              icone="logo-google"
              corFundo={cores.superficieSuave}
              corTexto={cores.textoPrincipal}
              onPress={entrarComGoogle}
              aCarregar={aAutenticarGoogle}
              desativado={aAutenticar}
              estilo={estilos.botaoGoogle}
            />
          </View>

          <View style={estilos.rodape}>
            <Text style={estilos.textoRodape}>Ainda não tens conta? </Text>
            <TouchableOpacity
              onPress={() => router.push("/registo")}
              activeOpacity={0.7}
            >
              <Text style={estilos.linkRegisto}>Criar conta</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={modalSobreVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalSobreVisivel(false)}
      >
        <View style={estilos.fundoModal}>
          <View style={estilos.cartaoModal}>
            <Image
              source={require("../../../assets/logo.png")}
              style={estilos.logoModal}
              resizeMode="cover"
            />
            <Text style={estilos.tituloModal}>Sobre o RepLog</Text>

            <View style={estilos.blocoModal}>
              <Text style={estilos.subtituloModal}>O que é a app</Text>
              <Text style={estilos.textoModal}>
                Um diário de treino simples e rápido para o ginásio. Organiza os
                teus treinos em Push, Pull, Legs e Upper Body, regista séries,
                repetições e cargas por máquina e guarda todo o histórico com
                data e hora.
              </Text>
            </View>

            <View style={estilos.blocoModal}>
              <Text style={estilos.subtituloModal}>Porquê foi criada?</Text>
              <Text style={estilos.textoModal}>
                Nasceu para substituir apontamentos soltos no bloco de notas por
                uma ferramenta prática, pensada para os treinos reais do dia a
                dia — direta ao assunto, com partilha de pesos entre treinos e
                suporte mesmo sem internet.
              </Text>
            </View>

            <Botao
              titulo="Fechar"
              onPress={() => setModalSobreVisivel(false)}
              estilo={estilos.botaoFecharModal}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function criarEstilos(CORES) {
  return StyleSheet.create({
  flex: {
    flex: 1,
  },
  contentor: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  barraTopo: {
    alignItems: "flex-end",
    paddingHorizontal: 22,
    paddingTop: 10,
  },
  botaoInfo: {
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
  conteudo: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingBottom: 32,
  },
  topo: {
    alignItems: "center",
    marginBottom: 26,
  },
  logoImagem: {
    width: 78,
    height: 78,
    borderRadius: 20,
    marginBottom: 14,
    ...SOMBRAS.suave,
  },
  titulo: {
    fontSize: 30,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    letterSpacing: -0.5,
  },
  subtitulo: {
    marginTop: 6,
    fontSize: 15,
    color: CORES.textoSecundario,
    textAlign: "center",
  },
  cartao: {
    backgroundColor: CORES.superficie,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.cartao,
  },
  botaoEntrar: {
    marginTop: 22,
  },
  divisorLinha: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 14,
  },
  divisorTraco: {
    flex: 1,
    height: 1,
    backgroundColor: CORES.borda,
  },
  divisorTexto: {
    marginHorizontal: 10,
    fontSize: 12.5,
    fontWeight: "600",
    color: CORES.textoSuave,
  },
  botaoGoogle: {
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  rodape: {
    marginTop: 24,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  textoRodape: {
    fontSize: 14.5,
    color: CORES.textoSecundario,
  },
  linkRegisto: {
    fontSize: 14.5,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  fundoModal: {
    flex: 1,
    backgroundColor: "rgba(24, 26, 32, 0.48)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  cartaoModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: CORES.superficie,
    borderRadius: 26,
    padding: 22,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.cartao,
  },
  logoModal: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignSelf: "center",
    marginBottom: 12,
  },
  tituloModal: {
    fontSize: 21,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    textAlign: "center",
    marginBottom: 16,
  },
  blocoModal: {
    marginBottom: 14,
  },
  subtituloModal: {
    fontSize: 13.5,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    marginBottom: 4,
  },
  textoModal: {
    fontSize: 13.5,
    color: CORES.textoSecundario,
    lineHeight: 20,
  },
  botaoFecharModal: {
    marginTop: 8,
    height: 48,
  },
});
}
