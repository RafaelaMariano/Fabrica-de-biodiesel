<section id="sobre" class="paper union">
    <p class="label">02 / Sobre a Soli3</p>
    <h2><?php soli_text('uniao'); ?></h2>
    <p class="intro"><?php soli_text('sobre'); ?></p>
    <div id="intercooperacao">
        <svg viewBox="0 0 1000 260" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <?php foreach ([30,130,230] as $i=>$y): ?>
            <path pathLength="1" stroke="<?php echo ['#005e63','#ad9032','#0a8889'][$i]; ?>" stroke-width="3" d="M0 <?php echo $y; ?> C420 <?php echo $y; ?> 375 <?php echo 260-$y; ?> 580 130 S800 130 1000 130"/>
            <?php endforeach; ?>
        </svg>
        <div class="partners"><?php soli_partners(); ?></div>
    </div>
</section>
