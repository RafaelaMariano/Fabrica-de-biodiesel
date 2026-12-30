<?php
// Valores iniciais do Personalizador. Campos vazios representam dados pendentes.
function soli_fields() {
    $fields = [
        'titulo'=>['Início','Do campo'],
        'linha'=>['Segunda linha','à'],
        'destaque'=>['Destaque','energia.'],
        'viagem'=>['Filme · Transporte','A soja pega a estrada.'],
        'chegada'=>['Filme · Recebimento','Do caminhão aos silos.'],
        'recepcao'=>['Filme · Recepção','Da moega, a soja segue para o processamento.'],
        'preparo'=>['Filme · Preparação','Os rolos quebram os grãos e os transformam em flocos.'],
        'separacao'=>['Filme · Separação','A centrifugação separa a glicerina do biodiesel.'],
        'reserva'=>['Filme · Armazenamento','O biodiesel segue para o reservatório.'],
        'circulacao'=>['Filme · Circulação','O óleo passa pelo trocador de calor.'],
        'transferencia'=>['Filme · Transferência','Do reservatório ao ponto de embarque.'],
        'abastecimento'=>['Filme · Embarque','O biodiesel abastece os vagões-tanque.'],
        'processo'=>['Filme · Processamento','Do grão, extraímos o óleo.'],
        'energia'=>['Filme · Biodiesel','No reator, o óleo dá origem ao biodiesel.'],
        'uniao'=>['Intercooperação','Três forças. Um propósito.'],
        'sobre'=>['Sobre','A Soli3 nasce da união de três cooperativas. Juntas, elas conectam o cultivo da soja à transformação industrial.'],
        'coop1'=>['Cooperativa 1','Cotrijal'],
        'coop2'=>['Cooperativa 2','Cotripal'],
        'coop3'=>['Cooperativa 3','Cotrisal'],
        'origem'=>['Origem','A força que vem da terra.'],
        'complexo'=>['Complexo','Uma nova dimensão para o agro.'],
        'estrutura'=>['Estrutura e tecnologia',''], 'capacidade'=>['Capacidade produtiva',''], 'logistica'=>['Logística',''],
        'produtos'=>['Produtos','Da soja, novas possibilidades.'],
        'impacto'=>['Sustentabilidade','Transformar para ir além.'],
        'regional'=>['Desenvolvimento regional',''], 'empregos'=>['Oportunidades',''], 'ambiental'=>['Sustentabilidade',''],
        'futuro'=>['Encerramento','Três forças. Uma nova energia.'],
        'email'=>['E-mail',''], 'endereco'=>['Endereço',''], 'linkedin'=>['LinkedIn',''], 'instagram'=>['Instagram',''],
        'aviso'=>['Nota editorial','Filme em prévia com imagens ilustrativas. Portfólio e dados institucionais em validação.']
    ];
    foreach (['Biodiesel','Óleo de soja','Farelo de soja','Glicerina','Casca de soja'] as $i => $name) {
        $fields["produto$i"] = ['Produto ' . ($i+1), $name];
        $fields["descricao$i"] = ["Descrição · $name", ''];
    }
    return $fields;
}

function soli_value($key) {
    return get_theme_mod('soli_' . $key, soli_fields()[$key][1]);
}
function soli_text($key, $placeholder = '') {
    echo esc_html(soli_value($key) ?: $placeholder);
}

add_action('customize_register', function ($manager) {
    $manager->add_section('soli', ['title'=>'Soli3 · Narrativa']);
    foreach (soli_fields() as $key => [$label, $default]) {
        $sanitize = match ($key) {
            'email'=>'sanitize_email', 'linkedin','instagram'=>'esc_url_raw', default=>'sanitize_text_field'
        };
        $manager->add_setting("soli_$key", ['default'=>$default, 'sanitize_callback'=>$sanitize]);
        $manager->add_control("soli_$key", ['section'=>'soli','label'=>$label,'type'=>'textarea']);
    }
    foreach (['macro'=>'Grãos','campo'=>'Lavoura','industria'=>'Complexo','mao'=>'Impacto','oleo'=>'Textura de óleo','video'=>'Vídeo do complexo'] as $key => $label) {
        $manager->add_setting("soli_$key", ['sanitize_callback'=>'absint']);
        $manager->add_control(new WP_Customize_Media_Control($manager, "soli_$key", [
            'section'=>'soli','label'=>$label,'mime_type'=>$key === 'video' ? 'video' : 'image'
        ]));
    }
});
