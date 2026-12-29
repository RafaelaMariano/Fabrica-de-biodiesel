import gsap from "gsap";

export function products() {
  const section = document.querySelector("#produtos");
  const rows = section.querySelectorAll("li");
  gsap.matchMedia().add("(min-height: 620px)", () => {
    if (section.offsetHeight > innerHeight + 5) return;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        pin: true,
        end: "+=240%",
        scrub: 0.45,
      },
    });
    rows.forEach((row, i) => {
      tl.fromTo(
        row,
        { opacity: 0.78 },
        { opacity: 1, x: 16, color: "#ffe19a", duration: 0.25 },
        i,
      ).to(
        ".liquid",
        {
          rotation: i * 76,
          scale: 1 + i * 0.08,
          filter: "hue-rotate(" + [0, 14, -14, 125, 20][i] + "deg)",
          borderRadius: i % 2 ? "35% 65% 38% 62%" : "64% 36% 60% 40%",
          duration: 1,
        },
        i,
      );
      if (i < rows.length - 1)
        tl.to(
          row,
          { opacity: 0.78, x: 0, color: "#f5f3ec", duration: 0.25 },
          i + 0.75,
        );
    });
  });
}
