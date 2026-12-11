import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao } from "../../components/Botao";
import { ModalConfirmacao } from "../../components/ModalConfirmacao";
import { SOMBRAS } from "../../constants/tema";
import { PAINEIS_TREINO } from "../../constants/treinos";
import { useTema } from "../../context/TemaContext";
import { useEcraInicial } from "./useEcraInicial";

export default function EcraInicialScreen() {
  const router = useRouter();
  const { cores, modoEscuro, alternarModoEscuro } = useTema();
  const estilos = useMemo(() => criarEstilos(cores), [cores]);
  const {
    dataHojeTexto,
    primeiroNome,
    estatisticasPaineis,
    pesquisa,
    setPesquisa,
    resultadosPesquisa,
    totalPendentes,
    aSincronizar,
    sincronizarAgora,
    etiquetaVersao,
    aVerificarUpdate,
    verificarAtualizacao,
    modalPlanoVisivel,
    abrirModalPlano,
    fecharModalPlano,
    modalSaidaVisivel,
    abrirModalSaida,
    fecharModalSaida,
    confirmarSaida,
  } = useEcraInicial();

  return (
    <SafeAreaView style={estilos.contentor}>
      <ScrollView
        style={estilos.scroll}
        contentContainerStyle={estilos.conteudoScroll}
        scrollEnabled={pesquisa.trim().length > 0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={estilos.cabecalho}>
          <View style={estilos.cabecalhoInfo}>
            <Text style={estilos.textoData}>{dataHojeTexto}</Text>
            <Text style={estilos.saudacao} numberOfLines={1}>
              Olá, {primeiroNome}
            </Text>
          </View>
          <View style={estilos.acoesCabecalho}>
            {totalPendentes > 0 ? (
              <TouchableOpacity
                style={estilos.botaoCabecalho}
                onPress={sincronizarAgora}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={aSincronizar ? "sync-outline" : "cloud-upload-outline"}
                  size={20}
                  color={cores.aviso}
                />
                <View style={estilos.badgeSync}>
                  <Text style={estilos.textoBadgeSync}>{totalPendentes}</Text>
                </View>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={estilos.botaoCabecalho}
              onPress={alternarModoEscuro}
              activeOpacity={0.75}
            >
              <Ionicons
                name={modoEscuro ? "sunny-outline" : "moon-outline"}
                size={20}
                color={cores.textoPrincipal}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={estilos.botaoCabecalho}
              onPress={abrirModalSaida}
              activeOpacity={0.75}
            >
              <Ionicons
                name="log-out-outline"
                size={20}
                color={cores.textoPrincipal}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={estilos.barraPesquisa}>
          <Ionicons
            name="search-outline"
            size={19}
            color={cores.textoSecundario}
            style={estilos.iconePesquisa}
          />
          <TextInput
            style={estilos.inputPesquisa}
            value={pesquisa}
            onChangeText={setPesquisa}
            placeholder="Procurar exercício..."
            placeholderTextColor={cores.textoSuave}
            returnKeyType="search"
            autoCorrect={false}
          />
          {pesquisa.length > 0 ? (
            <TouchableOpacity
              onPress={() => setPesquisa("")}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close-circle"
                size={19}
                color={cores.textoSuave}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {pesquisa.trim().length > 0 ? (
          <View style={estilos.resultadosWrap}>
            {resultadosPesquisa.length === 0 ? (
              <View style={estilos.pesquisaVazia}>
                <Ionicons
                  name="search-outline"
                  size={28}
                  color={cores.textoSuave}
                />
                <Text style={estilos.textoPesquisaVazia}>
                  Nenhum exercício encontrado para "{pesquisa.trim()}"
                </Text>
              </View>
            ) : (
              resultadosPesquisa.map(({ exercicio, painel }) => (
                <TouchableOpacity
                  key={exercicio.id}
                  style={estilos.cartaoResultado}
                  onPress={() =>
                    router.push({
                      pathname: "/registarSerie",
                      params: {
                        categoria: painel.id,
                        exercicioId: exercicio.id,
                      },
                    })
                  }
                  activeOpacity={0.82}
                >
                  <Image
                    source={exercicio.imagem}
                    style={estilos.imagemResultado}
                    resizeMode="cover"
                  />
                  <View style={estilos.infoResultado}>
                    <Text style={estilos.nomeResultado} numberOfLines={2}>
                      {exercicio.nome}
                    </Text>
                    <View style={estilos.linhaMetaResultado}>
                      <Text style={estilos.grupoResultado}>
                        {exercicio.grupo}
                      </Text>
                      <View
                        style={[
                          estilos.etiquetaPainelResultado,
                          { backgroundColor: painel.corSuave },
                        ]}
                      >
                        <Text
                          style={[
                            estilos.textoPainelResultado,
                            { color: painel.cor },
                          ]}
                        >
                          {exercicio.partilhado ? "Partilhado" : painel.titulo}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={cores.textoSuave}
                  />
                </TouchableOpacity>
              ))
            )}
          </View>
        ) : (
          <>
            <View style={estilos.mioloCentrado}>
              <View style={estilos.cabecalhoSeccao}>
                <View style={estilos.linhaTituloSeccao}>
                  <Text style={estilos.tituloSeccao}>Escolhe o teu treino</Text>
                  <TouchableOpacity
                    style={estilos.botaoInfoPlano}
                    onPress={abrirModalPlano}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color={cores.textoSecundario}
                    />
                  </TouchableOpacity>
                </View>
                <Text style={estilos.subtituloSeccao}>
                  Toca num painel para veres os exercícios e registar séries
                </Text>
              </View>

              <View style={estilos.grelhaPaineis}>
                {PAINEIS_TREINO.map((painel) => {
                  const estatisticas = estatisticasPaineis[painel.id] || {
                    total: 0,
                    hoje: 0,
                  };

                  return (
                    <TouchableOpacity
                      key={painel.id}
                      style={estilos.cartaoPainel}
                      onPress={() =>
                        router.push(`/listaExercicios/${painel.id}`)
                      }
                      activeOpacity={0.82}
                    >
                      <View style={estilos.topoPainel}>
                        <View
                          style={[
                            estilos.iconePainelWrap,
                            { backgroundColor: painel.corSuave },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={painel.icone}
                            size={25}
                            color={painel.cor}
                          />
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={cores.textoSuave}
                        />
                      </View>

                      <View style={estilos.centroPainel}>
                        <Text style={estilos.tituloPainel}>
                          {painel.titulo}
                        </Text>
                        <Text
                          style={estilos.subtituloPainel}
                          numberOfLines={2}
                        >
                          {painel.subtitulo}
                        </Text>
                      </View>

                      <View style={estilos.rodapePainel}>
                        {estatisticas.hoje > 0 ? (
                          <View
                            style={[
                              estilos.etiqueta,
                              { backgroundColor: painel.corSuave },
                            ]}
                          >
                            <Text
                              style={[
                                estilos.textoEtiqueta,
                                { color: painel.cor },
                              ]}
                            >
                              {estatisticas.hoje}{" "}
                              {estatisticas.hoje === 1
                                ? "série hoje"
                                : "séries hoje"}
                            </Text>
                          </View>
                        ) : (
                          <Text style={estilos.contagemSuave}>
                            {painel.exercicios.length} exercícios
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              style={estilos.botaoHistorico}
              onPress={() => router.push("/historico")}
              activeOpacity={0.85}
            >
              <View style={estilos.iconeHistoricoWrap}>
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color={cores.textoPrimaria}
                />
              </View>
              <View style={estilos.historicoTextoWrap}>
                <Text style={estilos.tituloHistorico}>Histórico Completo</Text>
                <Text style={estilos.subtituloHistorico} numberOfLines={2}>
                  Consulta os teus treinos por data e hora
                </Text>
              </View>
              <View style={estilos.setaHistoricoWrap}>
                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={cores.textoPrimaria}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.rodapeVersao}
              onPress={verificarAtualizacao}
              activeOpacity={0.7}
            >
              <Ionicons
                name="refresh-outline"
                size={11}
                color={cores.textoSuave}
              />
              <Text style={estilos.textoRodapeVersao}>
                {etiquetaVersao} •{" "}
                {aVerificarUpdate ? "A verificar..." : "Verificar atualização"}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <Modal
        visible={modalPlanoVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalPlano}
      >
        <View style={estilos.fundoModal}>
          <View style={estilos.cartaoModal}>
            <View style={estilos.iconeModalPlano}>
              <Ionicons
                name="barbell-outline"
                size={24}
                color={cores.textoPrincipal}
              />
            </View>
            <Text style={estilos.tituloModal}>Sobre o Plano de Treino</Text>
            <Text style={estilos.textoModal}>
              Os exercícios da RepLog seguem um plano estruturado e adaptado ao
              formato{" "}
              <Text style={estilos.negritoModal}>
                Push / Pull / Legs / Upper Body
              </Text>
              :
            </Text>

            <View style={estilos.listaPlanoModal}>
              <Text style={estilos.itemPlanoModal}>
                • <Text style={estilos.negritoModal}>Push:</Text> Peito, Ombros
                e Tríceps
              </Text>
              <Text style={estilos.itemPlanoModal}>
                • <Text style={estilos.negritoModal}>Pull:</Text> Costas,
                Bíceps e Deltóide Posterior
              </Text>
              <Text style={estilos.itemPlanoModal}>
                • <Text style={estilos.negritoModal}>Legs:</Text> Quadríceps,
                Posteriores, Adutores, Abdutores, Gémeos e Abdómen
              </Text>
              <Text style={estilos.itemPlanoModal}>
                • <Text style={estilos.negritoModal}>Upper Body:</Text>{" "}
                Seleção completa de tronco superior com partilha automática de
                cargas nos exercícios comuns
              </Text>
            </View>

            <Botao
              titulo="Entendi"
              onPress={fecharModalPlano}
              estilo={estilos.botaoFecharModal}
            />
          </View>
        </View>
      </Modal>

      <ModalConfirmacao
        visivel={modalSaidaVisivel}
        titulo="Terminar sessão"
        mensagem="Queres mesmo sair da tua conta RepLog?"
        textoConfirmar="Sair"
        tipo="neutro"
        aoCancelar={fecharModalSaida}
        aoConfirmar={confirmarSaida}
      />
    </SafeAreaView>
  );
}

function criarEstilos(CORES) {
  return StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  scroll: {
    flex: 1,
  },
  conteudoScroll: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 10,
  },
  cabecalhoInfo: {
    flex: 1,
    marginRight: 14,
  },
  textoData: {
    fontSize: 12.5,
    fontWeight: "600",
    color: CORES.textoSecundario,
    textTransform: "capitalize",
    letterSpacing: 0.2,
  },
  saudacao: {
    fontSize: 27,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    marginTop: 6,
    letterSpacing: -0.5,
  },
  acoesCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  botaoCabecalho: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
    alignItems: "center",
    justifyContent: "center",
    ...SOMBRAS.suave,
  },
  badgeSync: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: CORES.aviso,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  textoBadgeSync: {
    fontSize: 10,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  barraPesquisa: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.superficie,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: CORES.borda,
    paddingHorizontal: 14,
    height: 44,
    marginBottom: 10,
    ...SOMBRAS.suave,
  },
  iconePesquisa: {
    marginRight: 10,
  },
  inputPesquisa: {
    flex: 1,
    fontSize: 15,
    color: CORES.textoPrincipal,
    paddingVertical: 0,
  },
  resultadosWrap: {
    flex: 1,
    gap: 10,
    paddingBottom: 16,
  },
  pesquisaVazia: {
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
  textoPesquisaVazia: {
    fontSize: 14,
    color: CORES.textoSecundario,
    textAlign: "center",
  },
  cartaoResultado: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.superficie,
    borderRadius: 18,
    padding: 11,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.suave,
  },
  imagemResultado: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: CORES.superficieSuave,
    marginRight: 12,
  },
  infoResultado: {
    flex: 1,
    marginRight: 8,
  },
  nomeResultado: {
    fontSize: 15,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  linhaMetaResultado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  grupoResultado: {
    fontSize: 12.5,
    fontWeight: "600",
    color: CORES.textoSecundario,
  },
  etiquetaPainelResultado: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  textoPainelResultado: {
    fontSize: 11,
    fontWeight: "700",
  },
  mioloCentrado: {
    flex: 1,
    justifyContent: "center",
  },
  cabecalhoSeccao: {
    marginBottom: 10,
  },
  linhaTituloSeccao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  botaoInfoPlano: {
    padding: 2,
  },
  tituloSeccao: {
    fontSize: 21,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  subtituloSeccao: {
    marginTop: 3,
    fontSize: 13.5,
    color: CORES.textoSecundario,
  },
  grelhaPaineis: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  cartaoPainel: {
    width: "48%",
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: CORES.borda,
    minHeight: 142,
    justifyContent: "space-between",
    ...SOMBRAS.cartao,
  },
  topoPainel: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconePainelWrap: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  centroPainel: {
    marginTop: 12,
  },
  tituloPainel: {
    fontSize: 18,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  subtituloPainel: {
    marginTop: 4,
    fontSize: 12.5,
    color: CORES.textoSecundario,
    lineHeight: 17,
  },
  rodapePainel: {
    marginTop: 10,
  },
  etiqueta: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  textoEtiqueta: {
    fontSize: 12,
    fontWeight: "700",
  },
  contagemSuave: {
    fontSize: 12,
    color: CORES.textoSuave,
    fontWeight: "600",
  },
  botaoHistorico: {
    marginTop: 6,
    backgroundColor: CORES.primaria,
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    ...SOMBRAS.cartao,
  },
  historicoTextoWrap: {
    flex: 1,
    flexShrink: 1,
    marginHorizontal: 14,
  },
  iconeHistoricoWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  setaHistoricoWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  tituloHistorico: {
    fontSize: 16,
    fontWeight: "700",
    color: CORES.textoPrimaria,
  },
  subtituloHistorico: {
    marginTop: 2,
    fontSize: 12.5,
    color: CORES.textoPrimaria,
    opacity: 0.78,
  },
  rodapeVersao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    marginTop: 6,
    paddingVertical: 2,
  },
  textoRodapeVersao: {
    fontSize: 11,
    fontWeight: "600",
    color: CORES.textoSuave,
  },
  fundoModal: {
    flex: 1,
    backgroundColor: "rgba(17, 19, 23, 0.56)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  cartaoModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: CORES.superficie,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.cartao,
  },
  iconeModalPlano: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: CORES.superficieSuave,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  tituloModal: {
    fontSize: 19,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    textAlign: "center",
    marginBottom: 10,
  },
  textoModal: {
    fontSize: 13.5,
    color: CORES.textoSecundario,
    lineHeight: 20,
    marginBottom: 12,
  },
  listaPlanoModal: {
    gap: 7,
    marginBottom: 18,
  },
  itemPlanoModal: {
    fontSize: 13.5,
    color: CORES.textoSecundario,
    lineHeight: 19,
  },
  negritoModal: {
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  botaoFecharModal: {
    height: 48,
  },
});
}
