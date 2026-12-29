import gsap from "gsap";

export function chapters() {
  gsap.from(".partners p", {
    x: -32,
    stagger: 0.16,
    scrollTrigger: {
      trigger: "#intercooperacao",
      start: "top bottom",
      end: "center center",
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
  gsap.from("#complexo .back", {
    scale: 1.35,
    xPercent: 10,
    scrollTrigger: { trigger: "#complexo", scrub: true, end: "bottom top" },
  });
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
    clipPath: "inset(0 0 70% 0)",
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
