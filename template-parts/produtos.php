<section id="produtos">
    <div class="liquid" aria-hidden="true"><?php soli_photo('oleo'); ?></div>
    <div class="relative"><p class="label">05 / Transformação</p><h2><?php soli_text('produtos'); ?></h2></div>
    <ol class="relative"><?php for ($i=0;$i<5;$i++): ?>
        <li><h3><?php soli_text("produto$i"); ?></h3><p><?php soli_text("descricao$i"); ?></p></li>
    <?php endfor; ?></ol>
</section>
