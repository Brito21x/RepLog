import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Image,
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
import { Cabecalho } from "../../components/Cabecalho";
import { Input } from "../../components/Input";
import { ModalConfirmacao } from "../../components/ModalConfirmacao";
import { CORES, SOMBRAS } from "../../constantes/tema";
import { formatarDataHora } from "../../utilitarios/formatarData";
import { useRegistarSerie } from "./useRegistarSerie";

export default function RegistarSerieScreen() {
  const { categoria, exercicioId } = useLocalSearchParams();
  const router = useRouter();
  const {
    painel,
    exercicio,
    repeticoes,
    setRepeticoes,
    carga,
    setCarga,
    nota,
    setNota,
    aGuardar,
    avisoSucesso,
    ultimaSerie,
    seriesHojeExercicio,
    ajustarNumero,
    guardarSerie,
    repetirSerie,
    serieParaApagar,
    pedirRemocao,
    cancelarRemocao,
    confirmarRemocao,
  } = useRegistarSerie(categoria, exercicioId);

  return (
    <SafeAreaView style={estilos.contentor}>
      <KeyboardAvoidingView
        style={estilos.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Cabecalho
          titulo={painel.titulo}
          corPonto={painel.cor}
          iconeDireita="time-outline"
          aoPressionarDireita={() =>
            router.push({
              pathname: "/historico",
              params: {
                categoria: painel.id,
                maquina: exercicio?.nome || "",
              },
            })
          }
        />

        {avisoSucesso ? (
          <View style={estilos.bannerSucesso}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={CORES.sucesso}
              style={estilos.iconeBanner}
            />
            <Text style={estilos.textoBannerSucesso}>{avisoSucesso}</Text>
          </View>
        ) : null}

        <ScrollView
          contentContainerStyle={estilos.conteudoScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {exercicio ? (
            <View style={estilos.cartaoExercicio}>
              <Image
                source={exercicio.imagem}
                style={estilos.imagemExercicio}
                resizeMode="cover"
              />
              <View style={estilos.infoExercicio}>
                <Text style={estilos.nomeExercicio}>{exercicio.nome}</Text>
                <Text style={estilos.grupoExercicio}>
                  {exercicio.grupo}
                  {exercicio.partilhado ? " • Partilhado" : ""}
                </Text>
                {ultimaSerie ? (
                  <Text style={estilos.ultimoRegistoTexto}>
                    Último peso: {ultimaSerie.carga} kg ({ultimaSerie.repeticoes}{" "}
                    reps)
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}

          <View style={estilos.cartaoFormulario}>
            <Text style={estilos.tituloCartao}>Nova série</Text>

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
              <Text style={estilos.tituloSeccao}>Séries de Hoje</Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/historico",
                    params: {
                      categoria: painel.id,
                      maquina: exercicio?.nome || "",
                    },
                  })
                }
                activeOpacity={0.75}
              >
                <Text style={[estilos.linkHistoricoExercicio, { color: painel.cor }]}>
                  Histórico completo →
                </Text>
              </TouchableOpacity>
            </View>

            {seriesHojeExercicio.length === 0 ? (
              <View style={estilos.cartaoVazio}>
                <Text style={estilos.descricaoVazio}>
                  Ainda não registaste nenhuma série deste exercício hoje.
                </Text>
              </View>
            ) : (
              <View style={estilos.cartaoLista}>
                {seriesHojeExercicio.map((item, indice) => (
                  <View
                    key={`${item.id}_${item.criadoEmMs || indice}`}
                    style={[
                      estilos.linhaSerie,
                      indice === 0 && estilos.primeiraLinhaSerie,
                    ]}
                  >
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
                        {item.repeticoes} reps{" "}
                        <Text style={estilos.textoCargaSerie}>
                          {item.carga > 0
                            ? `• ${item.carga} kg`
                            : "• Peso corporal"}
                        </Text>
                      </Text>
                      <Text style={estilos.textoHoraSerie}>
                        {formatarDataHora(item.criadoEmMs || item.criadoEm)}
                        {item.pendenteSincronizacao
                          ? " • A aguardar internet"
                          : ""}
                        {item.nota ? ` • ${item.nota}` : ""}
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
                      onPress={() => pedirRemocao(item)}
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
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ModalConfirmacao
        visivel={Boolean(serieParaApagar)}
        titulo="Remover série"
        mensagem={
          serieParaApagar
            ? `Queres apagar ${serieParaApagar.repeticoes} repetições em ${serieParaApagar.maquina}?`
            : ""
        }
        textoConfirmar="Apagar"
        tipo="perigo"
        aoCancelar={cancelarRemocao}
        aoConfirmar={confirmarRemocao}
      />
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
  bannerSucesso: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.sucessoSuave,
    borderColor: CORES.sucesso,
    borderWidth: 1,
    marginHorizontal: 20,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  iconeBanner: {
    marginRight: 8,
  },
  textoBannerSucesso: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "700",
    color: CORES.sucesso,
  },
  conteudoScroll: {
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  cartaoExercicio: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    marginBottom: 14,
    ...SOMBRAS.suave,
  },
  imagemExercicio: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: CORES.superficieSuave,
    marginRight: 14,
  },
  infoExercicio: {
    flex: 1,
  },
  nomeExercicio: {
    fontSize: 17,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    lineHeight: 22,
  },
  grupoExercicio: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: "600",
    color: CORES.textoSecundario,
  },
  ultimoRegistoTexto: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
    color: CORES.textoPrincipal,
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
    fontSize: 17,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    marginBottom: 4,
  },
  etiquetaCampo: {
    fontSize: 13,
    fontWeight: "700",
    color: CORES.textoPrincipal,
    marginBottom: 6,
    marginTop: 8,
  },
  linhaMetricas: {
    flexDirection: "row",
    gap: 12,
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
    marginTop: 22,
  },
  cabecalhoHoje: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  tituloSeccao: {
    fontSize: 17,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  linkHistoricoExercicio: {
    fontSize: 13,
    fontWeight: "700",
  },
  cartaoVazio: {
    backgroundColor: CORES.superficie,
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  descricaoVazio: {
    fontSize: 13,
    color: CORES.textoSecundario,
    textAlign: "center",
  },
  cartaoLista: {
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.suave,
  },
  linhaSerie: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: CORES.superficieSuave,
  },
  primeiraLinhaSerie: {
    borderTopWidth: 0,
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
