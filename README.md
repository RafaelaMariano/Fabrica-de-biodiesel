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
- A Montserrat variável é servida pelo tema. O arquivo latino vem de `@fontsource-variable/montserrat` e a licença acompanha o ZIP. A navegação e o Lenis ficam em src/main.js. Os movimentos ficam em src/hero.js, src/chapters.js e src/products.js. O áudio opcional sintetiza vento no navegador.
- Antes de publicar, valide textos longos, contraste, fotos e desempenho em aparelhos físicos. A fixação dos produtos é desativada quando o conteúdo excede a altura disponível.

## Guia de manutenção visual

- `src/style.css` contém os tokens do Tailwind, a fonte, os estilos básicos e o filme. Em `src/editorial.css` ficam menu, intercooperação, origem, impacto e rodapé. A maquete e a exposição usam `src/explore.css`.
- `src/scene-config.js` reúne os caminhos relativos dos GLBs, o percurso, as câmeras e os materiais do filme. Cada linha de `shots` contém progresso, posição relativa, alvo e abertura em graus. Os quatro números em `finishes` representam cor, metalicidade, rugosidade e intensidade do relevo. O valor `shots` de `filme.php` controla o contador de etapas.
- Em `filme.php`, `screens` calibra o trecho original até a descarga. A entrada da fábrica ocorre em `entry` (0,84 do trecho inicial). Em `src/journey.js`, `unload` marca a descarga da carreta e `hopper` define a queda no funil. Mantenha `entry` após `unload.landed` e sincronize o contador em `shots` de `filme.php`. A quantidade e a escala dos grãos ficam em `src/process.js` (carreta) e `src/factory.js` (funil e esteira). `factoryScreens`, `drainScreens` e `railScreens` controlam a duração de cada percurso seguinte, em alturas da tela. Em `stages` cada legenda tem fase, início, fim e chave do Personalizador em `content.php`.
- Em `src/journey.js`, `inside`, `transfer` e `railway` são os planos de câmera. Cada linha define progresso, posição, alvo e abertura em graus. A câmera ferroviária acompanha a distância definida em `motion.rail.distance`. A primeira cena de cada fase herda a última da anterior.
- Em `src/journey.js`, cada trecho de `oilStages` define o início, o fim e os pontos do tubo transparente. O visor, o líquido e o alvo da câmera usam a mesma curva em `src/oil-line.js`. Ajuste as extremidades junto com os bocais dos equipamentos. A curva `deliveryPath` conecta o reservatório ao braço de carregamento em `deliveryX`.

### Linha de processamento

- `models/hall.mjs` monta o galpão. Em `models/preparation.mjs` ficam o quebrador, o laminador, os transportadores e o extrator. Preserve o prefixo `Rolo` nos pivôs que giram junto com a esteira em `src/factory.js`.
- `models/refining.mjs` posiciona o trocador de placas, os reatores e a centrífuga. Edite as peças compartilhadas em `models/fittings.mjs` e os acabamentos em `src/scene-config.js`. Após editar os modelos, rode `node models/hall.mjs` e `npm run pack`.
- A modelagem é conceitual. As referências visuais foram [CPM Roskamp](https://www.onecpm.com/product/1200-series-cracking-mill), [Bühler DOQB](https://www.buhlergroup.com/global/en/products/flaking_mill.html), [Desmet Reflex](https://www.desmet.com/en/feed/solvent-extraction/solvent-extractors/reflex-extractor) e [Alfa Laval BD](https://www.alfalaval.com/products/separation/centrifugal-separators/separators/bd-series/). A disposição, os visores e o percurso do óleo ilustram a narrativa e não especificam equipamentos adquiridos pela Soli3.

### Maquete

A maquete ilustra a distribuição aparente nas duas vistas fornecidas. Não use suas dimensões para medições. Faltam planta cotada, coordenadas e modelo de engenharia para conferir distâncias e posições. Os pontos identificam somente conjuntos visíveis.

1. Edite `models/site.mjs` e execute `node models/site.mjs` para gerar `media/3d/maquete.glb`. Para gerar todos os modelos execute `npm run models`.
2. Ajuste as coordenadas em `locations` e a vista inicial em `overview`, no arquivo `src/site-map.js`. X percorre a frente, Y indica altura e Z cresce em direção ao estacionamento.
3. O trajeto e as legendas ficam em `src/tour.js`, nas tabelas `path` e `stops`. Preserve os grupos `SiloAberto` e `TampaSilo` no GLB. O corte e o leito de grãos são ilustrativos. Em `src/explore.css`, a altura de `.visit` determina o comprimento da visita. O modo de movimento reduzido mantém somente os controles manuais.
4. Confira o arraste horizontal, as setas, os botões de zoom, as teclas + e − e a tecla Home. A rolagem vertical continua disponível na página. O vídeo e os dados do Personalizador ficam abaixo da maquete.
5. Se o modelo falhar, confira a foto de contingência cadastrada em Soli3 · Narrativa.

### Exposição de produtos

Mantenha a mesma ordem em `content.php` e na lista `states` de `src/derivatives.js`. Cada item define a cor, a rugosidade, a proporção líquida e a distância da câmera. Os materiais são representações artísticas. Valide nomes e textos com a empresa.

`src/products.js` sincroniza botões, nomes e rolagem. Em `src/scene-config.js`, `motion.productScroll` controla o percurso total e `productHold` define as pausas nas extremidades. As duas cenas secundárias compartilham a configuração de renderização de `src/stage.js`. Com movimento reduzido ou pouco espaço vertical, os textos ficam em leitura contínua.

## Onde dar manutenção na hero

O WordPress lê os arquivos PHP. A versão estática usa o corpo de `home.html`. Para atualizar só o CSS e o JavaScript, rode `npm run build` e depois `node export.mjs`. Se mudar o HTML em um template PHP, confira também a versão estática. O comando `node export.mjs --snapshot` substitui `home.html` pela página do WordPress local em execução, inclusive os textos e as imagens configurados nele.

| O que você quer ajustar | Onde procurar |
| --- | --- |
| Nome da etapa e momento de entrada dos textos | `filme.php` → `shots` e `cues`. Os números de 0 a 1 representam a fração da viagem inicial. |
| Duração do percurso | `filme.php` → `screens`, `factoryScreens`, `drainScreens` e `railScreens`. A unidade é uma altura da hero. |
| Caminhão e rodas | `src/film.js` → `positionTruck`. A tabela `shots` em `src/scene-config.js` define os enquadramentos iniciais. |
| Grãos, reservatório e saída do líquido | `src/process.js` para carga e basculamento, `src/factory.js` para funil e esteira, `src/reservoir.js` para o enchimento e a drenagem. |
| Folhas e textura da soja | `src/soy.js` → `soybean` e `leafMaterial`. Para refazer os mapas, execute `node models/soy-atlas.mjs`. |
| Distribuição da lavoura | `src/landscape.js` → `variants`, `greens` e `plots`. |
| Galpão, equipamentos e pórtico | `models/hall.mjs`. Execute `node models/hall.mjs` para atualizar `media/3d/galpao.glb`. |
| Seguimento do óleo e carregamento | `src/oil-line.js` sincroniza a frente do líquido, o foco da câmera e o bocal retrátil. |
| Trilhos e vagões | `src/expansion.js` → `track` e `buildTrain`. Os nomes em `CARS` correspondem aos grupos de `models/rail.mjs`, que gera `media/3d/ferrovia.glb`. |
| Título e texto da ferrovia | `template-parts/expansao.php`. O estilo fica em `.rail-story` em `src/style.css`. |

Depois de mudar uma animação, percorra o trecho para frente e para trás. Confira a posição das rodas, o encaixe do bocal no primeiro vagão-tanque e o reaparecimento do líquido. Rode `npm test` com o WordPress local ativo. Para distribuir o tema, gere o ZIP com `npm run pack`.

## Abertura 3D

A cena WebGL2 usa os modelos originais ilustrativos media/3d/graneleiro.glb e media/3d/complexo.glb. Não documentam a frota ou a planta oficial. Os arquivos já compilados fazem parte do tema. Para editar a geometria, altere models/build.mjs e models/industry.mjs e execute `npm run models` antes de `npm run pack`.

O GLTFLoader usa a pasta indicada em filme.php. Para trocar o veículo, preserve as medidas em metros, frente em +X, eixo vertical Y, raiz Graneleiro, rodas Wheel_0_L até Wheel_5_R com giro local Z e raio de 0,525 m, caçamba Tipper com pivô em (-8, 1.27, 0) e tampa Gate filha da caçamba. Recalibre o braço de carga e a moega se alterar a escala.

- filme.php define a duração da rolagem, os cinco momentos e os intervalos do texto do Personalizador.
- src/hero.js conecta GSAP e ScrollTrigger ao progresso da cena.
- src/film.js carrega os GLBs e controla a câmera e o veículo. src/landscape.js monta o ambiente e a luz. src/process.js anima a carga e a descarga da carreta.
- src/surfaces.js aplica os materiais físicos e ilumina a cena. O HDRI [Qwantani Sunset (Pure Sky)](https://polyhaven.com/a/qwantani_sunset_puresky), de Greg Zaal e Jarod Guest, e os mapas [Asphalt 02](https://polyhaven.com/a/asphalt_02), de Rob Tuytel, são CC0 e ficam hospedados no tema. O original qwantani.hdr fica fora do ZIP. Execute `npm run surfaces` para gerar a versão logarítmica do céu e os mapas de desgaste a partir das fontes locais.
- src/lens.js usa a profundidade do WebGL para oclusão e foco seletivo. Sem suporte a EXT_color_buffer_float, o render segue direto para a tela com tone mapping. src/dust.js controla a poeira.
- Sem WebGL2, com economia de dados ou movimento reduzido, a abertura é tipográfica, sem o trecho fixado. A pasta antiga media/filme fica fora do ZIP e não é usada pela página.

