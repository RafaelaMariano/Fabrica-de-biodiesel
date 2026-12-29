<?php
add_filter('language_attributes', function ($attributes) {
    return is_front_page() ? preg_replace('/lang="[^"]*"/', 'lang="pt-BR"', $attributes) : $attributes;
});

require_once __DIR__ . '/content.php';
require_once __DIR__ . '/filme.php';

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('custom-logo', ['flex-width' => true, 'flex-height' => true]);
    add_theme_support('html5', ['style', 'script', 'gallery', 'caption']);
    register_nav_menu('principal', 'Menu principal');
});

add_action('wp_enqueue_scripts', function () {
    $path = get_theme_file_path('dist/manifest.json');
    if (!is_readable($path)) return;
    $entry = json_decode(file_get_contents($path), true)['src/main.js'];
    $base = get_theme_file_uri('dist/');
    foreach ($entry['css'] as $i => $css) {
        wp_enqueue_style("soli3-$i", $base . $css, [], null);
    }
    wp_enqueue_script('soli3', $base . $entry['file'], [], null, true);
});
add_filter('script_loader_tag', function ($tag, $handle) {
    return $handle === 'soli3' ? str_replace('<script ', '<script type="module" ', $tag) : $tag;
}, 10, 2);

function soli_brand() {
    if (has_custom_logo()) {
        the_custom_logo();
    } else {
        printf(
            '<a class="custom-logo-link soli-original" href="%s" aria-label="Soli3 — Início"><img class="custom-logo" src="%s" width="1254" height="1254" alt="Soli3"></a>',
            esc_url(home_url('/#inicio')),
            esc_url(get_theme_file_uri('src/logo.png'))
        );
    }
}

function soli_partners() {
    foreach (['logo-cotrijal.svg','logo-cotripal.webp','bg_logo_cotrisal.png'] as $index => $file) {
        $key = 'coop' . ($index + 1);
        $name = soli_value($key);
        echo '<p>';
        if ($name === soli_fields()[$key][1]) {
            printf('<img loading="lazy" src="%s" alt="%s">',
                esc_url(get_theme_file_uri('src/' . $file)), esc_attr($name));
        } else {
            echo esc_html($name);
        }
        echo '</p>';
    }
}

function soli_links() {
    if (has_nav_menu('principal')) {
        wp_nav_menu(['theme_location' => 'principal', 'container' => false, 'depth' => 1]);
        return;
    }
    foreach (['inicio'=>'Início','sobre'=>'Sobre a Soli3','intercooperacao'=>'Intercooperação',
        'complexo'=>'Complexo industrial','produtos'=>'Produtos','sustentabilidade'=>'Sustentabilidade','contato'=>'Contato'] as $id => $label) {
        printf('<a href="%s">%s</a>', esc_url(home_url('/#' . $id)), esc_html($label));
    }
}

function soli_photo($id, $class = '') {
    $image = get_theme_mod('soli_' . $id);
    if ($image) {
        echo wp_get_attachment_image($image, 'full', false, ['class'=>$class, 'loading'=>'lazy']);
    } else {
        printf('<img alt="" class="%s" loading="lazy" decoding="async" src="%s">', esc_attr($class), esc_url(get_theme_file_uri("media/$id.webp")));
    }
}
