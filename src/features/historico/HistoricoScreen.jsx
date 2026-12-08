import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CORES, SOMBRAS } from "../../constantes/tema";
import { obterPainelPorId } from "../../constantes/treinos";
import {
  formatarEtiquetaDia,
  formatarHora,
} from "../../utilitarios/formatarData";
import { useHistorico } from "./useHistorico";

export default function HistoricoScreen() {
  const { categoria } = useLocalSearchParams();
  const router = useRouter();
  const {
    filtros,
    filtroSelecionado,
    setFiltroSelecionado,
    agrupadasPorDia,
    confirmarRemocao,
  } = useHistorico(categoria);

  return (
    <SafeAreaView style={estilos.contentor}>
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
        <Text style={estilos.tituloCabecalho}>Histórico</Text>
        <View style={estilos.espacadorCabecalho} />
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.linhaFiltros}
        >
          {filtros.map((f) => {
            const ativo = filtroSelecionado === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                style={[
                  estilos.etiquetaFiltro,
                  ativo && {
                    backgroundColor: f.cor,
                    borderColor: f.cor,
                  },
                ]}
                onPress={() => setFiltroSelecionado(f.id)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    estilos.textoFiltro,
                    ativo && estilos.textoFiltroAtivo,
                  ]}
                >
                  {f.titulo}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={estilos.conteudoScroll}
        showsVerticalScrollIndicator={false}
      >
        {agrupadasPorDia.length === 0 ? (
          <View style={estilos.cartaoVazio}>
            <Ionicons
              name="calendar-clear-outline"
              size={32}
              color={CORES.textoSuave}
            />
            <Text style={estilos.tituloVazio}>Sem treinos registados</Text>
            <Text style={estilos.descricaoVazio}>
              Escolhe um dos 4 painéis no ecrã inicial para registares as tuas
              séries e máquinas.
            </Text>
          </View>
        ) : (
          agrupadasPorDia.map(([chaveDia, seriesDia]) => (
            <View key={chaveDia} style={estilos.seccaoDia}>
              <View style={estilos.cabecalhoDia}>
                <Text style={estilos.tituloDia}>
                  {formatarEtiquetaDia(chaveDia)}
                </Text>
                <Text style={estilos.contagemDia}>
                  {seriesDia.length}{" "}
                  {seriesDia.length === 1 ? "série" : "séries"}
                </Text>
              </View>

              {seriesDia.map((item) => {
                const painel = obterPainelPorId(item.category);
                return (
                  <View key={item.id} style={estilos.cartaoHistorico}>
                    <View style={estilos.topoCartao}>
                      <View
                        style={[
                          estilos.emblemaCategoria,
                          { backgroundColor: painel.corSuave },
                        ]}
                      >
                        <Text
                          style={[
                            estilos.textoEmblemaCategoria,
                            { color: painel.cor },
                          ]}
                        >
                          {painel.titulo}
                        </Text>
                      </View>
                      <View style={estilos.linhaHora}>
                        <Ionicons
                          name="time-outline"
                          size={13}
                          color={CORES.textoSuave}
                        />
                        <Text style={estilos.textoHora}>
                          {formatarHora(item.createdAtMs || item.createdAt)}
                        </Text>
                      </View>
                    </View>

                    <View style={estilos.corpoCartao}>
                      <View style={estilos.infoCartao}>
                        <Text style={estilos.tituloMaquina}>{item.machine}</Text>
                        <Text style={estilos.textoMetricas}>
                          {item.reps} repetições{" "}
                          {item.weight > 0
                            ? `• ${item.weight} kg`
                            : "• Peso corporal"}
                        </Text>
                        {item.note ? (
                          <Text style={estilos.textoNota}>{item.note}</Text>
                        ) : null}
                      </View>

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
                  </View>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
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
  tituloCabecalho: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  espacadorCabecalho: {
    width: 42,
  },
  linhaFiltros: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
  },
  etiquetaFiltro: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  textoFiltro: {
    fontSize: 13,
    fontWeight: "600",
    color: CORES.textoSecundario,
  },
  textoFiltroAtivo: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  conteudoScroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 36,
  },
  cartaoVazio: {
    marginTop: 24,
    backgroundColor: CORES.superficie,
    borderRadius: 22,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  tituloVazio: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "700",
    color: CORES.textoPrincipal,
  },
  descricaoVazio: {
    marginTop: 6,
    fontSize: 13.5,
    color: CORES.textoSecundario,
    textAlign: "center",
    lineHeight: 19,
  },
  seccaoDia: {
    marginBottom: 22,
  },
  cabecalhoDia: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  tituloDia: {
    fontSize: 16,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    textTransform: "capitalize",
  },
  contagemDia: {
    fontSize: 12.5,
    fontWeight: "600",
    color: CORES.textoSecundario,
  },
  cartaoHistorico: {
    backgroundColor: CORES.superficie,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: CORES.borda,
    marginBottom: 10,
    ...SOMBRAS.suave,
  },
  topoCartao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  emblemaCategoria: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9,
  },
  textoEmblemaCategoria: {
    fontSize: 11.5,
    fontWeight: "800",
  },
  linhaHora: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  textoHora: {
    fontSize: 12,
    fontWeight: "600",
    color: CORES.textoSuave,
  },
  corpoCartao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  infoCartao: {
    flex: 1,
    marginRight: 10,
  },
  tituloMaquina: {
    fontSize: 15.5,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  textoMetricas: {
    marginTop: 2,
    fontSize: 13.5,
    color: CORES.textoSecundario,
    fontWeight: "600",
  },
  textoNota: {
    marginTop: 4,
    fontSize: 12,
    color: CORES.textoSuave,
    fontStyle: "italic",
  },
  botaoApagar: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: CORES.perigoSuave,
    alignItems: "center",
    justifyContent: "center",
  },
});
