import { useRouter } from "expo-router";
import {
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
import { CORES } from "../../constantes/tema";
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
          <View style={estilos.cabecalho}>
            <Text style={estilos.marca}>RepLog</Text>
            <Text style={estilos.titulo}>Iniciar sessão</Text>
            <Text style={estilos.subtitulo}>
              Entra para acederes aos teus treinos e histórico.
            </Text>
          </View>

          <View style={estilos.formulario}>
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
              placeholder="••••••••"
              secureTextEntry
              autoCapitalize="none"
              estiloContainer={estilos.espacoCampo}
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
              onPress={() => router.push("/registar")}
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
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: "center",
  },
  cabecalho: {
    marginBottom: 28,
  },
  marca: {
    fontSize: 15,
    fontWeight: "800",
    color: CORES.textoSecundario,
    letterSpacing: 0.4,
    marginBottom: 8,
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
    lineHeight: 21,
  },
  formulario: {
    width: "100%",
  },
  espacoCampo: {
    marginTop: 6,
  },
  botaoEntrar: {
    marginTop: 22,
  },
  rodape: {
    marginTop: 28,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  textoRodape: {
    fontSize: 14,
    color: CORES.textoSecundario,
  },
  linkRegisto: {
    fontSize: 14,
    fontWeight: "700",
    color: CORES.textoPrincipal,
  },
});
