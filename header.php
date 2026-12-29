<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1">
<?php if (is_front_page()): ?>
<meta name="description" content="<?php soli_text('sobre'); ?>">
<?php endif; wp_head(); ?>
<noscript><style>
.bar {position:absolute}
.toggle {display:none}
.bar noscript {margin-left:auto}
</style></noscript>
</head>
<body id="top" <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="bar flex items-center justify-between">
    <?php soli_brand(); ?>
    <noscript><a href="#contato">Menu ↓</a></noscript>
    <button class="toggle flex items-center gap-4" aria-expanded="false" aria-controls="menu"><span>Menu</span><i></i></button>
</header>
<nav id="menu" aria-label="Principal" data-lenis-prevent><?php soli_links(); ?></nav>
