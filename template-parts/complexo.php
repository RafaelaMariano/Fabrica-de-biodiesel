<section id="complexo" class="scene">
    <?php soli_photo('industria','back'); ?>
    <div class="site-title"><p class="label">04 / Complexo industrial</p><h2><?php soli_text('complexo'); ?></h2>
    </div>
    <div class="visit">
        <div class="site-map" hidden>
            <p class="tour-copy"></p>
            <canvas tabindex="0" aria-label="Maquete do complexo. Use as setas para girar, mais e menos para o zoom e Home para voltar."></canvas>
            <div class="pins"></div>
            <div class="map-tools" role="group" aria-label="Explorar maquete">
                <button type="button" data-action="left" aria-label="Girar à esquerda">↶</button>
                <button type="button" data-action="right" aria-label="Girar à direita">↷</button>
                <button type="button" data-action="out" aria-label="Afastar">−</button>
                <button type="button" data-action="in" aria-label="Aproximar">+</button>
                <button type="button" data-action="reset">Vista geral</button>
            </div>
            <p class="map-caption"><strong aria-live="polite">Arraste para girar</strong>Maquete ilustrativa, sem escala</p>
        </div>
    </div>
    <div class="site-data"><dl><?php foreach (['estrutura','capacidade','logistica'] as $key): ?>
        <div><dt><?php echo esc_html(soli_fields()[$key][0]); ?></dt><dd><?php soli_text($key,'A confirmar'); ?></dd></div>
    <?php endforeach; ?></dl>
    <?php if ($video = wp_get_attachment_url(get_theme_mod('soli_video',0))): ?>
        <video controls playsinline preload="none" src="<?php echo esc_url($video); ?>"></video>
    <?php endif; ?></div>
</section>
