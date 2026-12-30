<?php $film = soli_film(); ?>
<section id="inicio" class="hero" data-start data-film="<?php echo esc_attr(wp_json_encode($film)); ?>">
    <p class="film-status" role="status">Versão sem animação</p>
    <canvas class="film" aria-hidden="true"></canvas>
    <div class="cinema-shade"></div>
    <div class="film-title" data-cue="abertura">
        <p class="film-label">A jornada da soja</p>
        <h1><span><?php soli_text('titulo'); ?></span> <span><?php soli_text('linha'); ?> <em><?php soli_text('destaque'); ?></em></span></h1>
    </div>
    <?php foreach ($film['cues'] as $key => $range): ?>
        <?php if ($key === 'abertura') continue; ?>
        <p class="film-copy" data-cue="<?php echo esc_attr($key); ?>" aria-hidden="true"><?php soli_text($key); ?></p>
    <?php endforeach; ?>
    <?php foreach ($film['stages'] as $stage): ?>
        <p class="stage-copy" data-stage="<?php echo esc_attr($stage[3]); ?>" aria-hidden="true">
            <span>Visualização conceitual</span><?php soli_text($stage[3]); ?>
        </p>
    <?php endforeach; ?>
    <p class="sr-only">A soja é carregada no campo e segue por estrada até o complexo industrial. Após o recebimento e o processamento, o óleo extraído dos grãos é transformado em biodiesel. Na visualização conceitual, uma tubulação leva o combustível até os vagões-tanque para a partida do trem.</p>
    <?php get_template_part('template-parts/expansao'); ?>
    <div class="hero-foot flex items-center justify-between">
        <div class="count flex items-center" aria-hidden="true">
            <b>01</b><i></i><span><?php echo esc_html(sprintf('%02d', count($film['shots']))); ?></span>
            <strong><?php echo esc_html($film['shots'][0][1]); ?></strong>
        </div>
        <a href="#sobre" class="explore flex items-center gap-4" aria-label="Ir para Sobre a Soli3">
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" stroke-opacity=".48"/><path d="M22 13v17m-6-6 6 6 6-6"/></svg>
            <span>Role para explorar</span>
        </a>
        <button hidden class="audio" aria-pressed="false" aria-label="Som ambiente"><i></i><span>Som off</span></button>
    </div>
</section>
