<footer id="contato">
    <div class="partner-strip" role="group" aria-label="Cooperativas"><?php soli_partners(); ?></div>
    <div class="contact-heading">
        <h2>Contato</h2>
        <?php if (soli_value('email')): ?><a href="mailto:<?php soli_text('email'); ?>"><?php soli_text('email'); ?> ↗</a><?php endif; ?>
    </div>
    <div class="foot-grid">
        <div><?php soli_brand(); ?><p>Da origem à transformação.</p></div>
        <nav aria-label="Rodapé"><?php soli_links(); ?></nav>
        <div><h3>Soli3</h3>
        <?php if (!soli_value('email')): ?>Contato a confirmar<?php endif; ?>
        <p><?php soli_text('endereco'); ?></p>
        <?php foreach (['linkedin','instagram'] as $key) if (soli_value($key)): ?>
            <a href="<?php echo esc_url(soli_value($key)); ?>"><?php echo esc_html(soli_fields()[$key][0]); ?> ↗</a>
        <?php endif; ?>
        <?php the_privacy_policy_link(); ?></div>
    </div>
    <div class="fine flex justify-between gap-6"><p><?php soli_text('aviso'); ?></p><a href="#top">Topo ↑</a></div>
</footer>
<?php wp_footer(); ?>
</body></html>
