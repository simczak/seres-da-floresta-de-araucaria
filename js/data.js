/**
 * Dados dos Seres da Floresta
 * Ordenados por ALTURA (menor para maior)
 * Altura = do chão até o ponto mais alto do animal em posição natural
 */
const SERES_DATA = [
    {
        id: "abelha",
        name: "Abelha",
        size: 0.015, // 1.5 cm de altura
        sizeDisplay: "1.5 centímetros",
        dimension: "altura",
        image: "seres-floresta-img/abelha.png",
        description: "Inseto polinizador essencial para o ecossistema. As abelhas são responsáveis pela polinização de cerca de 75% das plantas cultivadas no mundo.",
        rulerPosition: "right",
        rulerScale: 1
    },
    {
        id: "quati",
        name: "Quati",
        size: 0.30, // 30 cm de altura (nas 4 patas)
        sizeDisplay: "30 centímetros",
        dimension: "altura",
        image: "seres-floresta-img/quati.png",
        description: "Mamífero onívoro da família dos procionídeos. Vive em grupos e é conhecido por seu focinho alongado e cauda listrada. Encontrado em florestas tropicais da América do Sul.",
        rulerPosition: "right",
        rulerScale: 1
    },
    {
        id: "cascavel",
        name: "Cascavel",
        size: 0.40, // 40 cm de altura (em posição de ataque/alerta)
        sizeDisplay: "40 centímetros",
        dimension: "altura",
        image: "seres-floresta-img/cascavel.png",
        description: "Serpente venenosa conhecida pelo chocalho na ponta da cauda. Quando em posição de ataque, ergue a parte frontal do corpo. Encontrada em áreas abertas e cerrados do Brasil.",
        rulerPosition: "right",
        rulerScale: 1
    },
    {
        id: "veado",
        name: "Veado",
        size: 0.70, // 70 cm de altura (no ombro, apoiado nas 4 patas)
        sizeDisplay: "70 centímetros",
        dimension: "altura",
        image: "seres-floresta-img/veado.png",
        description: "Mamífero herbívoro elegante encontrado em diversos habitats brasileiros. Os machos possuem chifres que são renovados anualmente.",
        rulerPosition: "right",
        rulerScale: 1
    },
    {
        id: "onca-parda",
        name: "Onça-Parda",
        size: 0.75, // 75 cm de altura (no ombro)
        sizeDisplay: "75 centímetros",
        dimension: "altura",
        image: "seres-floresta-img/onca-parda.png",
        description: "Também conhecida como suçuarana ou puma, é o segundo maior felino das Américas. Caçadora solitária e extremamente ágil, pode saltar até 5 metros de altura.",
        rulerPosition: "right",
        rulerScale: 1
    }
];

// Constantes de configuração
const CONFIG = {
    // Altura base do viewport (em svh) para escala
    BASE_VIEWPORT_HEIGHT: 57,
    // Altura de referência humana em metros
    HUMAN_HEIGHT: 1.7,
    // Duração das transições em ms (aumentado para zoom mais suave)
    TRANSITION_DURATION: 600,
    // Easing para transições
    EASING: 'ease-out'
};
