<?php get_header(); ?>
<main id="conteudo">
<?php foreach (['inicio','uniao','origem','complexo','produtos','impacto','futuro'] as $chapter) {
    get_template_part('template-parts/' . $chapter);
} ?>
</main>
<?php get_footer(); ?>
