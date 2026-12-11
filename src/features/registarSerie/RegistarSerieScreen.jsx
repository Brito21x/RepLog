import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useRef } from "react";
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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Botao } from "../../components/Botao";
import { Cabecalho } from "../../components/Cabecalho";
import { Input } from "../../components/Input";
import { ModalConfirmacao } from "../../components/ModalConfirmacao";
import { ModalEditarSerie } from "../../components/ModalEditarSerie";
import { SOMBRAS } from "../../constants/tema";
import { useTema } from "../../context/TemaContext";
import { formatarDataHora } from "../../utils/formatarData";
import { useRegistarSerie } from "./useRegistarSerie";

export default function RegistarSerieScreen() {
  const { categoria, exercicioId } = useLocalSearchParams();
  const router = useRouter();
  const { cores } = useTema();
  const insets = useSafeAreaInsets();
  const estilos = useMemo(() => criarEstilos(cores), [cores]);
  const scrollEvolucaoRef = useRef(null);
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
    ultimasTresSeries,
    seriesHojeExercicio,
    recordePessoal,
    evolucaoMaquina,
    totalPendentes,
    aSincronizar,
    sincronizarAgora,
    ajustarNumero,
    guardarSerie,
    repetirSerie,
    serieParaEditar,
    pedirEdicao,
    cancelarEdicao,
    confirmarEdicao,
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
                {recordePessoal ? (
                  <View style={estilos.badgePR}>
                    <Ionicons
                      name="trophy-outline"
                      size={13}
                      color={cores.textoSecundario}
                    />
                    <Text style={estilos.textoBadgePR}>
                      PR:{" "}
                      {Number(recordePessoal.carga) > 0
                        ? `${recordePessoal.carga} kg × ${recordePessoal.repeticoes}`
                        : `${recordePessoal.repeticoes} reps`}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}

          {ultimasTresSeries.length > 0 ? (
            <View style={estilos.cartaoUltimoTreino}>
              <View style={estilos.cabecalhoUltimoTreino}>
                <Ionicons
                  name="refresh-outline"
                  size={14}
                  color={cores.textoSecundario}
                />
                <Text style={estilos.tituloUltimoTreino}>
                  Último treino (toca para copiar)
                </Text>
              </View>
              <View style={estilos.linhaUltimasSeries}>
                {ultimasTresSeries.map((s, idx) => (
                  <TouchableOpacity
                    key={`${s.id}_${s.criadoEmMs || idx}`}
                    style={estilos.chipUltimaSerie}
                    activeOpacity={0.75}
                    onPress={() => {
                      setRepeticoes(String(s.repeticoes));
                      setCarga(String(s.carga));
                    }}
                  >
                    <Text style={[estilos.ordemUltimaSerie, { color: painel.cor }]}>
                      #{idx + 1}
                    </Text>
                    <Text style={estilos.valorUltimaSerie} numberOfLines={1}>
                      {s.repeticoes}r • {s.carga > 0 ? `${s.carga}kg` : "BW"}
                    </Text>
                  </TouchableOpacity>
                ))}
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
                      color={cores.textoPrincipal}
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
                      color={cores.textoPrincipal}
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
                      color={cores.textoPrincipal}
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
                      color={cores.textoPrincipal}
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
                        {item.nota ? ` • ${item.nota}` : ""}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={estilos.botaoEditar}
                      onPress={() => pedirEdicao(item)}
                      activeOpacity={0.75}
                    >
                      <Ionicons
                        name="create-outline"
                        size={16}
                        color={cores.textoPrincipal}
                      />
                    </TouchableOpacity>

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
                        color={cores.perigo}
                      />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {evolucaoMaquina.sessoes.length > 0 ? (
            <View style={estilos.cartaoEvolucao}>
              <View style={estilos.topoEvolucao}>
                <View>
                  <Text style={estilos.tituloEvolucao}>
                    Evolução na máquina
                  </Text>
                  <Text style={estilos.subtituloEvolucao}>
                    {evolucaoMaquina.sessoes.length}{" "}
                    {evolucaoMaquina.sessoes.length === 1
                      ? "dia registado"
                      : "dias registados"}
                  </Text>
                </View>
                {evolucaoMaquina.diferencaCarga !== null ? (
                  <View
                    style={[
                      estilos.etiquetaDelta,
                      {
                        backgroundColor:
                          evolucaoMaquina.diferencaCarga > 0
                            ? cores.sucessoSuave
                            : evolucaoMaquina.diferencaCarga < 0
                              ? cores.perigoSuave
                              : cores.superficieSuave,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        estilos.textoDelta,
                        {
                          color:
                            evolucaoMaquina.diferencaCarga > 0
                              ? cores.sucesso
                              : evolucaoMaquina.diferencaCarga < 0
                                ? cores.perigo
                                : cores.textoSecundario,
                        },
                      ]}
                    >
                      {evolucaoMaquina.diferencaCarga > 0
                        ? `+${evolucaoMaquina.diferencaCarga} kg`
                        : evolucaoMaquina.diferencaCarga < 0
                          ? `${evolucaoMaquina.diferencaCarga} kg`
                          : "= igual à anterior"}
                    </Text>
                  </View>
                ) : null}
              </View>

              <ScrollView
                ref={scrollEvolucaoRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={estilos.barrasEvolucao}
                onContentSizeChange={() =>
                  scrollEvolucaoRef.current?.scrollToEnd({ animated: false })
                }
              >
                {evolucaoMaquina.sessoes.map((sessao) => (
                  <View key={sessao.chave} style={estilos.colunaEvolucao}>
                    <Text style={estilos.valorBarra}>
                      {sessao.carga > 0
                        ? `${sessao.carga}kg`
                        : `${sessao.repeticoes}r`}
                    </Text>
                    <View style={estilos.trilhoBarra}>
                      <View
                        style={[
                          estilos.preenchimentoBarra,
                          {
                            height: `${sessao.percentagem}%`,
                            backgroundColor: painel.cor,
                          },
                        ]}
                      />
                    </View>
                    <Text style={estilos.dataBarra}>{sessao.etiqueta}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {totalPendentes > 0 ? (
            <TouchableOpacity
              style={estilos.pilulaSync}
              onPress={sincronizarAgora}
              activeOpacity={0.75}
            >
              <Ionicons
                name={aSincronizar ? "sync-outline" : "cloud-upload-outline"}
                size={15}
                color={cores.aviso}
              />
              <Text style={estilos.textoPilulaSync}>
                {aSincronizar
                  ? "A sincronizar..."
                  : `${totalPendentes} ${totalPendentes === 1 ? "série por sincronizar" : "séries por sincronizar"} • Tocar para enviar`}
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {avisoSucesso ? (
        <View
          pointerEvents="none"
          style={[estilos.bannerSucessoFlutuante, { top: insets.top + 60 }]}
        >
          <View style={estilos.bannerSucesso}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={cores.sucesso}
              style={estilos.iconeBanner}
            />
            <Text style={estilos.textoBannerSucesso}>{avisoSucesso}</Text>
          </View>
        </View>
      ) : null}

      <ModalEditarSerie
        visivel={Boolean(serieParaEditar)}
        serie={serieParaEditar}
        aoCancelar={cancelarEdicao}
        aoGuardar={confirmarEdicao}
      />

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

function criarEstilos(CORES) {
  return StyleSheet.create({
  flex: {
    flex: 1,
  },
  contentor: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  bannerSucessoFlutuante: {
    position: "absolute",
    left: 20,
    right: 20,
    zIndex: 40,
  },
  bannerSucesso: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.sucessoSuave,
    borderColor: CORES.sucesso,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    ...SOMBRAS.media,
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
  pilulaSync: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    backgroundColor: CORES.superficie,
    borderColor: CORES.borda,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 14,
    ...SOMBRAS.suave,
  },
  textoPilulaSync: {
    fontSize: 12,
    fontWeight: "700",
    color: CORES.textoSecundario,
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
  cartaoUltimoTreino: {
    backgroundColor: CORES.superficie,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: CORES.borda,
    marginBottom: 14,
    ...SOMBRAS.suave,
  },
  cabecalhoUltimoTreino: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  tituloUltimoTreino: {
    fontSize: 12,
    fontWeight: "700",
    color: CORES.textoSecundario,
  },
  linhaUltimasSeries: {
    flexDirection: "row",
    gap: 8,
  },
  chipUltimaSerie: {
    flex: 1,
    backgroundColor: CORES.superficieSuave,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: CORES.borda,
    alignItems: "center",
  },
  ordemUltimaSerie: {
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 2,
  },
  valorUltimaSerie: {
    fontSize: 12.5,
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
  botaoEditar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: CORES.superficieSuave,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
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
  badgePR: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: CORES.superficieSuave,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  textoBadgePR: {
    fontSize: 12,
    fontWeight: "700",
    color: CORES.textoPrincipal,
  },
  cartaoEvolucao: {
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.suave,
  },
  topoEvolucao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  tituloEvolucao: {
    fontSize: 14.5,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  subtituloEvolucao: {
    marginTop: 2,
    fontSize: 11.5,
    fontWeight: "600",
    color: CORES.textoSuave,
  },
  etiquetaDelta: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9,
  },
  textoDelta: {
    fontSize: 11.5,
    fontWeight: "800",
  },
  barrasEvolucao: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexGrow: 1,
    justifyContent: "flex-end",
    height: 96,
    gap: 12,
    paddingHorizontal: 4,
  },
  colunaEvolucao: {
    minWidth: 48,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
  },
  valorBarra: {
    fontSize: 11,
    fontWeight: "700",
    color: CORES.textoPrincipal,
    marginBottom: 4,
  },
  trilhoBarra: {
    width: 22,
    height: 50,
    borderRadius: 8,
    backgroundColor: CORES.superficieSuave,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  preenchimentoBarra: {
    width: "100%",
    borderRadius: 8,
  },
  dataBarra: {
    marginTop: 5,
    fontSize: 10.5,
    fontWeight: "600",
    color: CORES.textoSuave,
  },
});
}
