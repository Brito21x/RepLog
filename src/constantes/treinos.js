export const PAINEIS_TREINO = [
  {
    id: "push",
    titulo: "Push",
    subtitulo: "Peito, Ombros e Tríceps",
    icone: "barbell-outline",
    cor: "#E86A50",
    corSuave: "#FDECE8",
    maquinasSugeridas: [
      "Supino na Máquina",
      "Supino Inclinado",
      "Peck Deck",
      "Desenvolvimento de Ombros",
      "Elevação Lateral",
      "Tríceps na Polia",
    ],
  },
  {
    id: "pull",
    titulo: "Pull",
    subtitulo: "Costas, Trapézio e Bíceps",
    icone: "fitness-outline",
    cor: "#1E8E8E",
    corSuave: "#E5F5F5",
    maquinasSugeridas: [
      "Puxada Frontal",
      "Remada Baixa",
      "Remada Cavalinho",
      "Puxada Alta",
      "Bíceps na Polia",
      "Banco Scott na Máquina",
    ],
  },
  {
    id: "legs",
    titulo: "Legs",
    subtitulo: "Quadríceps, Posteriores e Glúteos",
    icone: "walk-outline",
    cor: "#D9822B",
    corSuave: "#FDF1E2",
    maquinasSugeridas: [
      "Prensa de Pernas 45°",
      "Cadeira Extensora",
      "Mesa Flexora",
      "Cadeira Flexora",
      "Agachamento Hack",
      "Gémeos na Máquina",
    ],
  },
  {
    id: "upper",
    titulo: "Upper Body",
    subtitulo: "Tronco Completo e Braços",
    icone: "body-outline",
    cor: "#635BFF",
    corSuave: "#EEEDFF",
    maquinasSugeridas: [
      "Supino na Máquina",
      "Puxada Frontal",
      "Remada na Máquina",
      "Desenvolvimento de Ombros",
      "Bíceps na Polia",
      "Tríceps com Corda",
    ],
  },
];

export function obterPainelPorId(id) {
  return PAINEIS_TREINO.find((painel) => painel.id === id) || PAINEIS_TREINO[0];
}
