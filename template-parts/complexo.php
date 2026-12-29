<section id="complexo" class="scene">
    <?php soli_photo('industria','back'); ?>
    <div><p class="label">04 / Complexo industrial</p><h2><?php soli_text('complexo'); ?></h2>
    <dl><?php foreach (['estrutura','capacidade','logistica'] as $key): ?>
        <div><dt><?php echo esc_html(soli_fields()[$key][0]); ?></dt><dd><?php soli_text($key,'A confirmar'); ?></dd></div>
    <?php endforeach; ?></dl>
    <?php if ($video = wp_get_attachment_url(get_theme_mod('soli_video',0))): ?>
        <video controls playsinline preload="none" src="<?php echo esc_url($video); ?>"></video>
    <?php endif; ?></div>
</section>
