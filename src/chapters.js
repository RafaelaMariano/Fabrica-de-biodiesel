import gsap from "gsap";

export function chapters() {
  // As três marcas permanecem fixas. Só os pontos de controle das curvas se movem.
  const lines = document.querySelectorAll("#intercooperacao path");
  const weave = gsap.timeline({
    scrollTrigger: {
      trigger: "#intercooperacao",
      start: "top 85%",
      end: "bottom 14%",
      scrub: true,
    },
  });
  for (const index of [0, 2]) {
    const side = index - 1;
    const path = (bend, width) =>
      "M0 " +
      (130 + 100 * side) +
      " C410 " +
      (130 + 100 * side) +
      " 375 " +
      (130 - bend * side) +
      " " +
      width +
      " 130 S800 130 1000 130";
    weave
      .to(lines[index], { attr: { d: path(156, 545) }, ease: "sine.inOut" }, 0)
      .to(
        lines[index],
        { attr: { d: path(100, 580) }, ease: "sine.inOut" },
        0.5,
      );
  }
  for (const selector of [".union h2", "#sustentabilidade h2", "#futuro h2"]) {
    gsap.from(selector, {
      clipPath: "inset(0 0 100% 0)",
      y: 46,
      ease: "power2.out",
      scrollTrigger: {
        trigger: selector,
        start: "top 96%",
        end: "top 55%",
        scrub: 0.36,
      },
    });
  }
  gsap.from(".contact-heading h2", {
    letterSpacing: ".025em",
    xPercent: 4,
    scrollTrigger: {
      trigger: ".contact-heading",
      start: "top bottom",
      end: "center 64%",
      scrub: true,
    },
  });
  gsap.fromTo(
    "#intercooperacao path",
    { strokeDasharray: "1 1", strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      stagger: 0.1,
      scrollTrigger: {
        trigger: "#intercooperacao",
        start: "top 90%",
        end: "center 42%",
        scrub: true,
      },
    },
  );
  gsap
    .timeline({
      scrollTrigger: {
        trigger: "#origem",
        pin: true,
        scrub: 0.5,
        start: "top top",
        end: "+=110%",
      },
    })
    .fromTo(
      ".macro",
      { clipPath: "circle(90% at 65% 40%)" },
      { clipPath: "circle(0% at 65% 40%)", scale: 1.3 },
      0,
    )
    .from("#origem .back", { scale: 1.45 }, 0)
    .from("#origem h2", { yPercent: 50 }, 0);
  gsap.from("#complexo dl div", {
    y: 50,
    stagger: 0.2,
    scrollTrigger: {
      trigger: "#complexo dl",
      start: "top bottom",
      end: "top 65%",
      scrub: true,
    },
  });
  gsap.from(".impact img", {
    clipPath: "inset(0 20% 65% 0 round 0 38% 0 0)",
    scrollTrigger: {
      trigger: ".impact",
      scrub: true,
      start: "top 85%",
      end: "center 60%",
    },
  });
  gsap.from("#futuro .back", {
    scale: 1.6,
    scrollTrigger: {
      trigger: "#futuro",
      start: "top bottom",
      end: "bottom bottom",
      scrub: true,
    },
  });
}
