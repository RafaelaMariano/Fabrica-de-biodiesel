# Soli3

Tema clássico para WordPress 6.4+ com PHP 8.0+. A página inicial usa front-page.php. O arquivo vazio iindex.html é anterior ao tema e não participa da execução.

## Ambiente local

Use Node 24.18+ e npm 11.16+ para atender às versões recomendadas pelas dependências do Playground.

1. Execute `npm ci` e `npm run build`.
2. Execute `npm run dev`. Aguarde o Playground indicar que o WordPress está pronto em http://127.0.0.1:9400/. É preciso internet para obter o WordPress. Use apenas em desenvolvimento local. O banco é temporário e os arquivos do tema estão montados diretamente na pasta de trabalho.
3. Em outro terminal, `npm run watch` recompila os assets. Recarregue a página para conferir alterações.
4. Com Chrome instalado e o servidor pronto, `npm test` verifica desktop, celular, falha de WebGL, economia de dados, movimento reduzido e a página sem JS.
5. `npm run pack` recompila e cria soli3.zip. Instale em Aparência → Temas → Adicionar tema → Enviar tema. O servidor de produção não precisa de Node.

## Edição

- O PNG original da Soli3 em src/logo.png aparece no cabeçalho, encerramento e rodapé. Uma marca escolhida em Aparência → Personalizar → Identidade do site tem prioridade e usa o próprio fundo. Confira o contraste ao substituir.
- Em Soli3 · Narrativa, revise os textos, substitua fotos, selecione um vídeo opcional e preencha cooperativas, contatos, redes, dados operacionais e indicadores com unidades e período. Os campos de descrição dos cinco produtos estão vazios. Valide o portfólio antes da publicação e atualize a nota editorial.
- Configure a política em Configurações → Privacidade. O link aparece após publicação. O menu padrão pode ser substituído em Aparência → Menus, localização Menu principal. Use links para /#inicio, /#sobre, /#intercooperacao, /#complexo, /#produtos, /#sustentabilidade e /#contato, ajustados à URL da instalação.
- As imagens editoriais WebP da raiz de media são ilustrações provisórias geradas por IA. A vista industrial não documenta instalações reais.
- As fontes DM Sans e Instrument Serif são servidas localmente. A navegação e o Lenis ficam em src/main.js. Os movimentos ficam em src/hero.js, src/chapters.js e src/products.js. O áudio opcional sintetiza vento no navegador.
- Antes de publicar, valide textos longos, contraste, fotos e desempenho em aparelhos físicos. A fixação dos produtos é desativada quando o conteúdo excede a altura disponível.

## Abertura 3D

A cena WebGL2 usa os modelos originais ilustrativos media/3d/graneleiro.glb e media/3d/complexo.glb. Não documentam a frota ou a planta oficial. Os arquivos já compilados fazem parte do tema. Para editar a geometria, altere models/build.mjs e models/industry.mjs e execute `npm run models` antes de `npm run pack`.

O GLTFLoader usa a pasta indicada em filme.php. Para trocar o veículo, preserve as medidas em metros, frente em +X, eixo vertical Y, raiz Graneleiro, rodas Wheel_0_L até Wheel_5_R com giro local Z e raio de 0,525 m, caçamba Tipper com pivô em (-8, 1.27, 0) e tampa Gate filha da caçamba. Recalibre o braço de carga e a moega se alterar a escala.

- filme.php define a duração da rolagem, os cinco momentos e os intervalos do texto do Personalizador.
- src/hero.js conecta GSAP e ScrollTrigger ao progresso da cena.
- src/film.js carrega os GLBs e controla a câmera e o veículo. src/landscape.js monta o ambiente e a luz. src/process.js anima a carga, a descarga e a representação conceitual da conversão do óleo.
- src/surfaces.js aplica os materiais físicos e ilumina a cena. O HDRI [Qwantani Sunset (Pure Sky)](https://polyhaven.com/a/qwantani_sunset_puresky), de Greg Zaal e Jarod Guest, e os mapas [Asphalt 02](https://polyhaven.com/a/asphalt_02), de Rob Tuytel, são CC0 e ficam hospedados no tema. O original qwantani.hdr fica fora do ZIP. Execute `npm run surfaces` para gerar a versão logarítmica do céu e os mapas de desgaste a partir das fontes locais.
- src/lens.js usa a profundidade do WebGL para oclusão e foco seletivo. Sem suporte a EXT_color_buffer_float, o render segue direto para a tela com tone mapping. src/dust.js controla a poeira.
- Sem WebGL2, com economia de dados ou movimento reduzido, a abertura é tipográfica, sem o trecho fixado. A pasta antiga media/filme fica fora do ZIP e não é usada pela página.

