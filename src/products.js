import { motion } from "./scene-config";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// O primeiro e o último produto têm uma pequena pausa antes de liberar a página.
const HOLD = motion.productHold;
export function products(lenis) {
  const section = document.querySelector("#produtos");
  const rows = [...section.querySelectorAll("li")];
  const controls = section.querySelector(".product-controls");
  const buttons = controls.querySelectorAll("button");
  const last = rows.length - 1;
  gsap.matchMedia().add("(min-height: 570px)", () => {
    section.classList.add("gallery");
    controls.hidden = false;
    rows.forEach((row) => (row.hidden = false));
    if (
      section.scrollHeight > section.clientHeight + 3 ||
      rows.some((r) => r.scrollHeight > r.clientHeight + 4)
    ) {
      section.classList.remove("gallery");
      controls.hidden = true;
      return;
    }
    let active = -1,
      draw,
      alive = true;
    const state = { p: -HOLD };
    function sync() {
      const p = gsap.utils.clamp(0, last, state.p);
      const index = Math.round(p);
      if (active !== index) {
        active = index;
        controls
          .querySelector("span")
          .setAttribute(
            "aria-label",
            rows[index].querySelector("h3").textContent,
          );
        controls.querySelector("span").textContent =
          "0" + (index + 1) + " / 0" + rows.length;
        buttons[0].disabled = !index;
        buttons[1].disabled = index === last;
        // A legenda sempre termina de entrar, mesmo se a rolagem parar entre dois produtos.
        rows.forEach((row, i) => {
          row.setAttribute("aria-hidden", i !== index);
          row.hidden = i !== index;
          if (i === index)
            gsap.fromTo(
              row,
              { y: 20, clipPath: "inset(0 0 95% 0)" },
              {
                y: 0,
                clipPath: "inset(0 0 0% 0)",
                ease: "power2.out",
                duration: 0.35,
                overwrite: true,
              },
            );
        });
      }
      draw?.(p);
    }
    const tween = gsap.to(state, {
      p: last + HOLD,
      ease: "none",
      onUpdate: sync,
      scrollTrigger: {
        trigger: section,
        pin: true,
        start: "top top",
        end: motion.productScroll,
        scrub: 0.36,
      },
    });
    function select(index) {
      const { start, end } = tween.scrollTrigger;
      const y = start + ((end - start) * (index + HOLD)) / (last + HOLD * 2);
      lenis.scrollTo(y, { duration: 0.64 });
    }
    buttons[0].onclick = () => select(Math.max(0, active - 1));
    buttons[1].onclick = () => select(Math.min(last, active + 1));
    sync();
    const preload = ScrollTrigger.create({
      trigger: section,
      start: "top 170%",
      once: true,
      onEnter: async () => {
        if (!window.WebGL2RenderingContext || navigator.connection?.saveData)
          return;
        try {
          const { derivatives } = await import("./derivatives");
          if (!alive) return;
          draw = derivatives(section.querySelector("canvas"));
          sync();
          section.classList.add("rendered");
        } catch (e) {
          console.warn("Exposição 3D indisponível", e);
        }
      },
    });
    return () => {
      alive = false;
      preload.kill();
      draw?.dispose();
      controls.hidden = true;
      section.classList.remove("gallery", "rendered");
      for (const row of rows) {
        row.hidden = false;
        row.removeAttribute("aria-hidden");
        row.removeAttribute("style");
      }
    };
  });
}
