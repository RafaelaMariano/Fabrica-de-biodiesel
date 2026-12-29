<?php
// Posições normalizadas da viagem no ScrollTrigger.
function soli_film() {
    return [
        'base' => trailingslashit(get_theme_file_uri('media/3d')),
        'screens' => 6.5,
        'drainScreens' => 2.4,
        'shots' => [
            [0, 'Carregamento'], [.195, 'Transporte'], [.46, 'Complexo'],
            [.642, 'Descarga'], [.81, 'Transformação'],
        ],
        'cues' => [
            'abertura' => [0, .118],
            'viagem' => [.212, .355],
            'chegada' => [.49, .636],
            'processo' => [.819, .907],
            'energia' => [.91, 1],
        ],
    ];
}
