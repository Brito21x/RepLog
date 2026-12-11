import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Cabecalho } from "../../components/Cabecalho";
import { SOMBRAS } from "../../constants/tema";
import { useTema } from "../../context/TemaContext";
import { useListaExercicios } from "./useListaExercicios";

export default function ListaExerciciosScreen() {
  const { categoria } = useLocalSearchParams();
  const router = useRouter();
  const { cores } = useTema();
  const estilos = useMemo(() => criarEstilos(cores), [cores]);
  const { painel, contagemHojePorExercicio } = useListaExercicios(categoria);

  return (
    <SafeAreaView style={estilos.contentor}>
      <Cabecalho
        titulo={painel.titulo}
        corPonto={painel.cor}
        iconeDireita="time-outline"
        aoPressionarDireita={() =>
          router.push(`/historico?categoria=${painel.id}`)
        }
      />

      <ScrollView
        contentContainerStyle={estilos.conteudoScroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={estilos.tituloSeccao}>Escolhe o exercício</Text>
        <Text style={estilos.subtituloSeccao}>{painel.subtitulo}</Text>

        <View style={estilos.listaExercicios}>
          {painel.exercicios.map((exercicio) => {
            const seriesHoje =
              contagemHojePorExercicio[exercicio.nome.toLowerCase()] || 0;

            return (
              <TouchableOpacity
                key={exercicio.id}
                style={estilos.cartaoExercicio}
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
                  style={estilos.imagemExercicio}
                  resizeMode="cover"
                />
                <View style={estilos.infoExercicio}>
                  <Text style={estilos.nomeExercicio} numberOfLines={2}>
                    {exercicio.nome}
                  </Text>
                  <Text style={estilos.grupoExercicio}>{exercicio.grupo}</Text>
                </View>

                {seriesHoje > 0 ? (
                  <View
                    style={[
                      estilos.badgeSeries,
                      { backgroundColor: painel.cor },
                    ]}
                  >
                    <Text style={estilos.textoBadgeSeries}>
                      {seriesHoje} {seriesHoje === 1 ? "série" : "séries"}
                    </Text>
                  </View>
                ) : (
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={cores.textoSuave}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function criarEstilos(CORES) {
  return StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudoScroll: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 32,
  },
  tituloSeccao: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.textoPrincipal,
  },
  subtituloSeccao: {
    marginTop: 2,
    fontSize: 13.5,
    color: CORES.textoSecundario,
    marginBottom: 16,
  },
  listaExercicios: {
    gap: 12,
  },
  cartaoExercicio: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    ...SOMBRAS.suave,
  },
  imagemExercicio: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: CORES.superficieSuave,
    marginRight: 14,
  },
  infoExercicio: {
    flex: 1,
    marginRight: 10,
  },
  nomeExercicio: {
    fontSize: 15,
    fontWeight: "800",
    color: CORES.textoPrincipal,
    lineHeight: 20,
  },
  grupoExercicio: {
    marginTop: 3,
    fontSize: 12.5,
    fontWeight: "600",
    color: CORES.textoSecundario,
  },
  badgeSeries: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  textoBadgeSeries: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
}
