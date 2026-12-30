<?php
// Posições normalizadas da viagem no ScrollTrigger.
function soli_film() {
    return [
        'base' => trailingslashit(get_theme_file_uri('media/3d')),
        // Distâncias de rolagem em alturas da hero. Cada valor equivale a uma altura da janela.
        'screens' => 6.5,
        'factoryScreens' => 7.5,
        'drainScreens' => 4.3,
        'railScreens' => 4.8,
        // Cada par define o início e o nome exibido no contador da viagem.
        'shots' => [
            [0, 'Carregamento'], [.195, 'Transporte'], [.46, 'Complexo'],
            [.642, 'Descarga'], [.84, 'Transformação'],
        ],
        // Início e fim de cada texto, de 0 a 1. A chave corresponde a data-cue no HTML.
        'cues' => [
            'abertura' => [0, .118],
            'viagem' => [.212, .355],
            'chegada' => [.49, .636],
        ],
        // Trecho, início, fim e campo do Personalizador.
        'stages' => [
            ['factory', .045, .236, 'recepcao'],
            ['factory', .242, .408, 'preparo'],
            ['factory', .413, .516, 'processo'],
            ['factory', .518, .609, 'circulacao'],
            ['factory', .612, .698, 'energia'],
            ['factory', .701, .795, 'separacao'],
            ['factory', .799, 1, 'reserva'],
            ['transfer', .015, .63, 'transferencia'],
            ['transfer', .65, .998, 'abastecimento'],
        ],
    ];
}
