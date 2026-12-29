<section class="paper" id="sustentabilidade">
    <p class="label">06 / Impacto e sustentabilidade</p><h2><?php soli_text('impacto'); ?></h2>
    <div class="impact"><?php soli_photo('mao'); ?><dl>
    <?php foreach (['regional','empregos','ambiental'] as $key): ?>
        <div><dt><?php echo esc_html(soli_fields()[$key][0]); ?></dt>
        <dd><?php soli_text($key,'—'); ?><?php if (!soli_value($key)): ?><small>Indicador pendente</small><?php endif; ?></dd></div>
    <?php endforeach; ?></dl></div>
</section>
