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
import { useRegisto } from "./useRegisto";

export default function RegistoScreen() {
  const router = useRouter();
  const {
    nome,
    setNome,
    email,
    setEmail,
    palavraPasse,
    setPalavraPasse,
    confirmarPalavraPasse,
    setConfirmarPalavraPasse,
    aRegistar,
    registar,
  } = useRegisto();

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
            <Text style={estilos.titulo}>Criar conta</Text>
            <Text style={estilos.subtitulo}>
              Regista-te para guardares as tuas séries e o teu histórico.
            </Text>
          </View>

          <View style={estilos.formulario}>
            <Input
              etiqueta="Nome"
              valor={nome}
              aoAlterarTexto={setNome}
              placeholder="O teu nome"
              autoCapitalize="words"
            />

            <Input
              etiqueta="E-mail"
              valor={email}
              aoAlterarTexto={setEmail}
              placeholder="nome@exemplo.com"
              tipoTeclado="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              estiloContainer={estilos.espacoCampo}
            />

            <Input
              etiqueta="Palavra-passe"
              valor={palavraPasse}
              aoAlterarTexto={setPalavraPasse}
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
              autoCapitalize="none"
              estiloContainer={estilos.espacoCampo}
            />

            <Input
              etiqueta="Confirmar palavra-passe"
              valor={confirmarPalavraPasse}
              aoAlterarTexto={setConfirmarPalavraPasse}
              placeholder="Repete a palavra-passe"
              secureTextEntry
              autoCapitalize="none"
              estiloContainer={estilos.espacoCampo}
            />

            <Botao
              titulo="Criar conta"
              onPress={registar}
              aCarregar={aRegistar}
              estilo={estilos.botaoRegistar}
            />
          </View>

          <View style={estilos.rodape}>
            <Text style={estilos.textoRodape}>Já tens conta? </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Text style={estilos.linkEntrar}>Iniciar sessão</Text>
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
    marginBottom: 24,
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
  botaoRegistar: {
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
  linkEntrar: {
    fontSize: 14,
    fontWeight: "700",
    color: CORES.textoPrincipal,
  },
});
