import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao } from "../../components/Botao";
import { Input } from "../../components/Input";
import { CORES, SOMBRAS } from "../../constantes/tema";
import { formatarHora } from "../../utilitarios/formatarData";
import { useNovoTreino } from "./useNovoTreino";

export default function NovoTreinoScreen() {
  const { categoria } = useLocalSearchParams();
  const router = useRouter();
  const {
    painel,
    maquina,
    setMaquina,
    repeticoes,
    setRepeticoes,
    carga,
    setCarga,
    nota,
    setNota,
    aGuardar,
    seriesHojeCategoria,
    sugestoesMaquinas,
    agrupadasHoje,
    ajustarNumero,
    guardarSerie,
    repetirSerie,
    confirmarRemocao,
  } = useNovoTreino(categoria);

  return (
    <SafeAreaView style={estilos.contentor}>
      <KeyboardAvoidingView
        style={estilos.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={estilos.cabecalho}>
          <TouchableOpacity
            style={estilos.botaoIcone}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={CORES.textoPrincipal}
            />
          </TouchableOpacity>

          <View style={estilos.centroCabecalho}>
            <View
              style={[estilos.pontoCategoria, { backgroundColor: painel.cor }]}
            />
            <Text style={estilos.tituloCabecalho}>{painel.titulo}</Text>
          </View>

          <TouchableOpacity
            style={estilos.botaoIcone}
            onPress={() => router.push(`/historico?categoria=${painel.id}`)}
            activeOpacity={0.75}
          >
            <Ionicons
              name="time-outline"
              size={20}
              color={CORES.textoPrincipal}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={estilos.conteudoScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={estilos.cartaoFormulario}>
            <Text style={estilos.tituloCartao}>Registar nova série</Text>
            <Text style={estilos.subtituloCartao}>{painel.subtitulo}</Text>

            <Input
              etiqueta="Máquina / Exercício"
              valor={maquina}
              aoAlterarTexto={setMaquina}
              placeholder="Ex: Supino na Máquina"
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={estilos.linhaSugestoes}
            >
              {sugestoesMaquinas.map((item) => {
                const selecionada =
                  maquina.trim().toLowerCase() === item.toLowerCase();
                return (
                  <TouchableOpacity
                    key={item}
                    style={[
                      estilos.etiquetaSugestao,
                      selecionada && {
                        backgroundColor: painel.corSuave,
                        borderColor: painel.cor,
                      },
                    ]}
                    onPress={() => setMaquina(item)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        estilos.textoSugestao,
                        selecionada && {
                          color: painel.cor,
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={estilos.linhaMetricas}>
              <View style={estilos.caixaMetrica}>
                <Text style={estilos.etiquetaCampo}>Repetições</Text>
                <View style={estilos.controloNumerico}>
                  <TouchableOpacity
                    style={estilos.botaoPasso}
                    onPress={() =>
                      ajustarNumero(setRepeticoes, repeticoes, -1, 1)
                    }
                  >
                    <Ionicons
                      name="remove"
                      size={18}
                      color={CORES.textoPrincipal}
                    />
                  </TouchableOpacity>
                  <TextInput
                    style={estilos.entradaPasso}
                    value={repeticoes}
                    onChangeText={setRepeticoes}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                  <TouchableOpacity
                    style={estilos.botaoPasso}
                    onPress={() =>
                      ajustarNumero(setRepeticoes, repeticoes, 1, 1)
                    }
                  >
                    <Ionicons
                      name="add"
                      size={18}
                      color={CORES.textoPrincipal}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={estilos.caixaMetrica}>
                <Text style={estilos.etiquetaCampo}>Carga (kg)</Text>
                <View style={estilos.controloNumerico}>
                  <TouchableOpacity
                    style={estilos.botaoPasso}
                    onPress={() => ajustarNumero(setCarga, carga, -2.5, 0)}
                  >
                    <Ionicons
                      name="remove"
                      size={18}
                      color={CORES.textoPrincipal}
                    />
                  </TouchableOpacity>
                  <TextInput
                    style={estilos.entradaPasso}
                    value={carga}
                    onChangeText={setCarga}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                  />
                  <TouchableOpacity
                    style={estilos.botaoPasso}
                    onPress={() => ajustarNumero(setCarga, carga, 2.5, 0)}
                  >
                    <Ionicons
                      name="add"
                      size={18}
                      color={CORES.textoPrincipal}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <Input
              etiqueta="Nota (opcional)"
              valor={nota}
              aoAlterarTexto={setNota}
              placeholder="Ex: Última série até à falha"
            />

            <Botao
              titulo="Registar Série"
              icone="checkmark-circle-outline"
              corFundo={painel.cor}
              onPress={guardarSerie}
              aCarregar={aGuardar}
              estilo={estilos.botaoGuardar}
            />
          </View>

          <View style={estilos.seccaoHoje}>
            <View style={estilos.cabecalhoHoje}>
              <Text style={estilos.tituloSeccao}>Sessão de Hoje</Text>
              <Text style={estilos.contagemHoje}>
                {seriesHojeCategoria.length}{" "}
                {seriesHojeCategoria.length === 1 ? "série" : "séries"}
              </Text>
            </View>

            {agrupadasHoje.length === 0 ? (
              <View style={estilos.cartaoVazio}>
                <Ionicons
                  name="barbell-outline"
                  size={28}
                  color={CORES.textoSuave}
                />
                <Text style={estilos.tituloVazio}>Ainda sem séries hoje</Text>
                <Text style={estilos.descricaoVazio}>
                  Regista a tua primeira série acima para começares o treino de{" "}
                  {painel.titulo}.
                </Text>
              </View>
            ) : (
              agrupadasHoje.map(([nomeMaquina, seriesMaquina]) => (
                <View key={nomeMaquina} style={estilos.cartaoGrupoMaquina}>
                  <View style={estilos.cabecalhoGrupoMaquina}>
                    <Text style={estilos.tituloGrupoMaquina}>
                      {nomeMaquina}
                    </Text>
                    <Text style={estilos.contagemGrupoMaquina}>
                      {seriesMaquina.length}{" "}
                      {seriesMaquina.length === 1 ? "série" : "séries"}
                    </Text>
                  </View>

                  {seriesMaquina.map((item, indice) => (
                    <View key={item.id} style={estilos.linhaSerie}>
                      <View
                        style={[
                          estilos.emblemaNumeroSerie,
                          { backgroundColor: painel.corSuave },
                        ]}
                      >
                        <Text
                          style={[
                            estilos.textoNumeroSerie,
                            { color: painel.cor },
                          ]}
                        >
                          #{indice + 1}
                        </Text>
                      </View>

                      <View style={estilos.infoSerie}>
                        <Text style={estilos.textoPrincipalSerie}>
                          {item.reps} reps{" "}
                          <Text style={estilos.textoCargaSerie}>
                            {item.weight > 0
                              ? `• ${item.weight} kg`
                              : "• Peso corporal"}
                          </Text>
                        </Text>
                        <Text style={estilos.textoHoraSerie}>
                          {formatarHora(item.createdAtMs || item.createdAt)}
                          {item.note ? ` • ${item.note}` : ""}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={estilos.botaoRepetir}
                        onPress={() => repetirSerie(item)}
                        activeOpacity={0.75}
                      >
                        <Ionicons
                          name="duplicate-outline"
                          size={16}
                          color={painel.cor}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={estilos.botaoApagar}
                        onPress={() => confirmarRemocao(item)}
                        activeOpacity={0.75}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={16}
                          color={CORES.perigo}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ))
            )}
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
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  botaoIcone: {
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
  centroCabecalho: {
    flexDirection: "row",
    alignItems: "center",
  },
  pontoCategoria: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  tituloCabecalho: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  conteudoScroll: {
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  cartaoFormulario: {
    backgroundColor: CORES.superficie,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.cartao,
  },
  tituloCartao: {
    fontSize: 18,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  subtituloCartao: {
    marginTop: 2,
    fontSize: 13,
    color: CORES.textoSecundario,
    marginBottom: 8,
  },
  etiquetaCampo: {
    fontSize: 12.5,
    fontWeight: "700",
    color: CORES.textoSecundario,
    marginBottom: 6,
    marginTop: 8,
  },
  linhaSugestoes: {
    paddingVertical: 10,
    gap: 8,
  },
  etiquetaSugestao: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: CORES.superficieSuave,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  textoSugestao: {
    fontSize: 12.5,
    color: CORES.textoSecundario,
    fontWeight: "600",
  },
  linhaMetricas: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  caixaMetrica: {
    flex: 1,
  },
  controloNumerico: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.superficieSuave,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CORES.borda,
    height: 48,
    paddingHorizontal: 6,
  },
  botaoPasso: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: CORES.superficie,
    alignItems: "center",
    justifyContent: "center",
  },
  entradaPasso: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  botaoGuardar: {
    marginTop: 18,
    height: 52,
  },
  seccaoHoje: {
    marginTop: 24,
  },
  cabecalhoHoje: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  tituloSeccao: {
    fontSize: 18,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  contagemHoje: {
    fontSize: 13,
    fontWeight: "700",
    color: CORES.textoSecundario,
  },
  cartaoVazio: {
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  tituloVazio: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: "700",
    color: CORES.textoPrincipal,
  },
  descricaoVazio: {
    marginTop: 4,
    fontSize: 13,
    color: CORES.textoSecundario,
    textAlign: "center",
    lineHeight: 18,
  },
  cartaoGrupoMaquina: {
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: CORES.borda,
    marginBottom: 12,
    ...SOMBRAS.suave,
  },
  cabecalhoGrupoMaquina: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  tituloGrupoMaquina: {
    fontSize: 16,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  contagemGrupoMaquina: {
    fontSize: 12,
    fontWeight: "600",
    color: CORES.textoSecundario,
  },
  linhaSerie: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: CORES.superficieSuave,
  },
  emblemaNumeroSerie: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    marginRight: 10,
  },
  textoNumeroSerie: {
    fontSize: 12,
    fontWeight: "800",
  },
  infoSerie: {
    flex: 1,
  },
  textoPrincipalSerie: {
    fontSize: 14.5,
    fontWeight: "700",
    color: CORES.textoPrincipal,
  },
  textoCargaSerie: {
    fontWeight: "500",
    color: CORES.textoSecundario,
  },
  textoHoraSerie: {
    marginTop: 2,
    fontSize: 12,
    color: CORES.textoSuave,
  },
  botaoRepetir: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: CORES.superficieSuave,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
  botaoApagar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: CORES.perigoSuave,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
});
