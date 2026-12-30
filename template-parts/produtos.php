<section id="produtos">
    <div class="liquid" aria-hidden="true"><?php soli_photo('oleo'); ?></div>
    <canvas class="exhibit" aria-hidden="true"></canvas>
    <div class="product-heading relative"><p class="label">05 / Transformação</p><h2><?php soli_text('produtos'); ?></h2></div>
    <div class="product-controls" hidden>
        <button type="button" aria-label="Produto anterior">←</button>
        <span aria-live="polite"></span>
        <button type="button" aria-label="Próximo produto">→</button>
    </div>
    <ol class="relative"><?php for ($i=0;$i<5;$i++): ?>
        <li><h3><?php soli_text("produto$i"); ?></h3><p><?php soli_text("descricao$i"); ?></p></li>
    <?php endfor; ?></ol>
</section>
