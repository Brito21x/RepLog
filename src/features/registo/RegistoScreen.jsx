import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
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
import { SOMBRAS } from "../../constants/tema";
import { useTema } from "../../context/TemaContext";
import { useRegisto } from "./useRegisto";

export default function RegistoScreen() {
  const router = useRouter();
  const { cores } = useTema();
  const estilos = useMemo(() => criarEstilos(cores), [cores]);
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
          <View style={estilos.topo}>
            <View style={estilos.emblema}>
              <Ionicons
                name="person-add-outline"
                size={24}
                color={cores.textoPrimaria}
              />
            </View>
            <Text style={estilos.titulo}>Criar conta</Text>
            <Text style={estilos.subtitulo}>
              Preenche os teus dados para começares no RepLog.
            </Text>
          </View>

          <View style={estilos.cartao}>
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
            />

            <Input
              etiqueta="Palavra-passe"
              valor={palavraPasse}
              aoAlterarTexto={setPalavraPasse}
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
              autoCapitalize="none"
            />

            <Input
              etiqueta="Confirmar palavra-passe"
              valor={confirmarPalavraPasse}
              aoAlterarTexto={setConfirmarPalavraPasse}
              placeholder="Repete a palavra-passe"
              secureTextEntry
              autoCapitalize="none"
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

function criarEstilos(CORES) {
  return StyleSheet.create({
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
    marginBottom: 22,
  },
  emblema: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: CORES.primaria,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    ...SOMBRAS.suave,
  },
  titulo: {
    fontSize: 28,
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
  botaoRegistar: {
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
  linkEntrar: {
    fontSize: 14.5,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
});
}
