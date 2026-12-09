import { useRouter } from "expo-router";
import {
  Image,
  KeyboardAvoidingView,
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
import { CORES, SOMBRAS } from "../../constantes/tema";
import { useLogin } from "./useLogin";

export default function LoginScreen() {
  const router = useRouter();
  const {
    email,
    setEmail,
    palavraPasse,
    setPalavraPasse,
    aAutenticar,
    entrar,
  } = useLogin();

  return (
    <SafeAreaView style={estilos.contentor}>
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
              source={require("../../../assets/logo.jpg")}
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
              estilo={estilos.botaoEntrar}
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
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  flex: {
    flex: 1,
  },
  contentor: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingVertical: 28,
    justifyContent: "center",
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
});
