import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CORES, SOMBRAS } from "../../constantes/tema";
import { PAINEIS_TREINO } from "../../constantes/treinos";
import { useEcraInicial } from "./useEcraInicial";

export default function EcraInicialScreen() {
  const router = useRouter();
  const {
    dataHojeTexto,
    primeiroNome,
    totalSeriesHoje,
    totalSeries,
    horaUltimaSerie,
    estatisticasPaineis,
    confirmarSaida,
  } = useEcraInicial();

  return (
    <SafeAreaView style={estilos.contentor}>
      <ScrollView
        contentContainerStyle={estilos.conteudoScroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={estilos.cabecalho}>
          <View>
            <Text style={estilos.textoData}>{dataHojeTexto}</Text>
            <Text style={estilos.saudacao}>Olá, {primeiroNome}</Text>
          </View>
          <TouchableOpacity
            style={estilos.botaoSair}
            onPress={confirmarSaida}
            activeOpacity={0.75}
          >
            <Ionicons
              name="log-out-outline"
              size={20}
              color={CORES.textoPrincipal}
            />
          </TouchableOpacity>
        </View>

        <View style={estilos.cartaoResumo}>
          <View style={estilos.itemResumo}>
            <Text style={estilos.numeroResumo}>{totalSeriesHoje}</Text>
            <Text style={estilos.etiquetaResumo}>Séries hoje</Text>
          </View>
          <View style={estilos.separadorResumo} />
          <View style={estilos.itemResumo}>
            <Text style={estilos.numeroResumo}>{totalSeries}</Text>
            <Text style={estilos.etiquetaResumo}>Total registado</Text>
          </View>
          <View style={estilos.separadorResumo} />
          <View style={estilos.itemResumo}>
            <Text style={estilos.numeroResumo}>{horaUltimaSerie}</Text>
            <Text style={estilos.etiquetaResumo}>Última série</Text>
          </View>
        </View>

        <View style={estilos.cabecalhoSeccao}>
          <Text style={estilos.tituloSeccao}>Escolhe o teu treino</Text>
          <Text style={estilos.subtituloSeccao}>
            Toca num painel para registar séries e máquinas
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
                onPress={() => router.push(`/treino/${painel.id}`)}
                activeOpacity={0.82}
              >
                <View style={estilos.topoPainel}>
                  <View
                    style={[
                      estilos.iconePainelWrap,
                      { backgroundColor: painel.corSuave },
                    ]}
                  >
                    <Ionicons
                      name={painel.icone}
                      size={24}
                      color={painel.cor}
                    />
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={CORES.textoSuave}
                  />
                </View>

                <Text style={estilos.tituloPainel}>{painel.titulo}</Text>
                <Text style={estilos.subtituloPainel} numberOfLines={2}>
                  {painel.subtitulo}
                </Text>

                <View style={estilos.rodapePainel}>
                  {estatisticas.hoje > 0 ? (
                    <View
                      style={[
                        estilos.etiqueta,
                        { backgroundColor: painel.corSuave },
                      ]}
                    >
                      <Text
                        style={[estilos.textoEtiqueta, { color: painel.cor }]}
                      >
                        {estatisticas.hoje}{" "}
                        {estatisticas.hoje === 1 ? "série hoje" : "séries hoje"}
                      </Text>
                    </View>
                  ) : (
                    <Text style={estilos.contagemSuave}>
                      {estatisticas.total}{" "}
                      {estatisticas.total === 1 ? "série" : "séries"} no total
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={estilos.botaoHistorico}
          onPress={() => router.push("/historico")}
          activeOpacity={0.85}
        >
          <View style={estilos.historicoEsquerda}>
            <View style={estilos.iconeHistoricoWrap}>
              <Ionicons name="calendar-outline" size={22} color="#FFFFFF" />
            </View>
            <View>
              <Text style={estilos.tituloHistorico}>Histórico Completo</Text>
              <Text style={estilos.subtituloHistorico}>
                Consulta todos os treinos com data e hora
              </Text>
            </View>
          </View>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudoScroll: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
  },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  textoData: {
    fontSize: 13,
    fontWeight: "600",
    color: CORES.textoSecundario,
    textTransform: "capitalize",
  },
  saudacao: {
    fontSize: 28,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    marginTop: 2,
    letterSpacing: -0.4,
  },
  botaoSair: {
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
  cartaoResumo: {
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: CORES.borda,
    marginBottom: 24,
    ...SOMBRAS.suave,
  },
  itemResumo: {
    flex: 1,
    alignItems: "center",
  },
  numeroResumo: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  etiquetaResumo: {
    marginTop: 3,
    fontSize: 12,
    color: CORES.textoSecundario,
    fontWeight: "500",
  },
  separadorResumo: {
    width: 1,
    height: 28,
    backgroundColor: CORES.borda,
  },
  cabecalhoSeccao: {
    marginBottom: 14,
  },
  tituloSeccao: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  subtituloSeccao: {
    marginTop: 2,
    fontSize: 13,
    color: CORES.textoSecundario,
  },
  grelhaPaineis: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 14,
  },
  cartaoPainel: {
    width: "47.8%",
    backgroundColor: CORES.superficie,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: CORES.borda,
    minHeight: 168,
    justifyContent: "space-between",
    ...SOMBRAS.cartao,
  },
  topoPainel: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconePainelWrap: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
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
    marginTop: 14,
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
    marginTop: 22,
    backgroundColor: CORES.primaria,
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...SOMBRAS.cartao,
  },
  historicoEsquerda: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  iconeHistoricoWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  tituloHistorico: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  subtituloHistorico: {
    marginTop: 2,
    fontSize: 12.5,
    color: "rgba(255,255,255,0.75)",
  },
});
