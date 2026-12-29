import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Ruído filtrado de vento, somente após interação.
function ambience() {
  if (!window.AudioContext) return;
  const button = document.querySelector(".audio");
  button.hidden = false;
  let context;
  button.onclick = async () => {
    if (!context) {
      context = new AudioContext();
      const buffer = context.createBuffer(
        1,
        context.sampleRate * 6,
        context.sampleRate,
      );
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++)
        data[i] =
          (Math.random() - 0.5) *
          (0.14 + 0.055 * Math.sin((i / data.length) * 2 * Math.PI));
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.frequency.value = 640;
      source.connect(filter).connect(context.destination);
      source.start();
    }
    const on = button.getAttribute("aria-pressed") === "false";
    if (on) await context.resume();
    else await context.suspend();
    button.setAttribute("aria-pressed", on);
    button.querySelector("span").textContent = on ? "Som on" : "Som off";
  };
}

export function hero(reduced) {
  ambience();
  const root = document.querySelector(".hero");
  const config = JSON.parse(root.dataset.film);
  const canvas = root.querySelector(".film");
  const status = root.querySelector(".film-status");
  if (reduced || navigator.connection?.saveData) return;
  if (!window.WebGL2RenderingContext) {
    status.textContent = "Cena 3D indisponível neste navegador";
    return;
  }
  root.classList.add("loading");
  status.textContent = "Carregando cena 3D";
  let draw = () => {};
  const number = root.querySelector(".count b");
  const label = root.querySelector(".count strong");
  const state = { position: 0 };
  const next = document.querySelector("#sobre");
  const drainDuration = config.drainScreens / config.screens;
  const bridge = { progress: 0 };
  next.classList.add("receiving");
  let last = -1;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: root,
      pin: true,
      start: "top top",
      scrub: 0.35,
      end: () =>
        "+=" +
        Math.round(root.offsetHeight * (config.screens + config.drainScreens)),
    },
  });
  tl.to(
    state,
    {
      position: 1,
      duration: 1,
      onUpdate() {
        const t = state.position;
        const index = config.shots.reduce(
          (n, [start], i) => (t >= start ? i : n),
          0,
        );
        if (index !== last) {
          last = index;
          root.toggleAttribute("data-start", index === 0);
          number.textContent = String(index + 1).padStart(2, "0");
          label.textContent = config.shots[index][1];
        }
        root.style.setProperty(
          "--played",
          (1 + t * (config.shots.length - 1)) / config.shots.length,
        );
        draw(t, bridge.progress);
      },
    },
    0,
  );

  // Títulos usam o mesmo progresso normalizado da câmera e do veículo.
  root.querySelectorAll("[data-cue]").forEach((el) => {
    const [start, end] = config.cues[el.dataset.cue];
    const fade = Math.min(0.035, (end - start) / 3);
    if (start > 0)
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 38 },
        { autoAlpha: 1, y: 0, duration: fade },
        start,
      );
    if (end < 1)
      tl.to(el, { autoAlpha: 0, y: -34, duration: fade }, end - fade);
  });
  tl.to(".hero-foot", { autoAlpha: 0, duration: 0.035 }, 0.965);
  // O último trecho do pin compartilha uma viewport com a seção real.
  tl.to(
    root.querySelector('[data-cue="energia"]'),
    { autoAlpha: 0, y: -28, duration: drainDuration * 0.18 },
    1 + drainDuration * 0.226,
  );
  tl.to(
    bridge,
    {
      progress: 1,
      duration: drainDuration,
      onUpdate() {
        const p = bridge.progress;
        root.toggleAttribute("data-immersed", p > 0.734);
        draw(state.position, p);
        root.style.setProperty(
          "--scene-shade",
          1 - gsap.utils.clamp(0, 1, (p - 0.39) / 0.22),
        );
        next.style.visibility = p >= 0.91 ? "visible" : "hidden";
      },
    },
    1,
  );
  tl.fromTo(
    next.querySelectorAll(":scope > .label,:scope > h2,:scope > .intro"),
    { y: 42, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: drainDuration * 0.06,
      stagger: drainDuration * 0.01,
      ease: "power2.out",
    },
    1 + drainDuration * 0.916,
  );
  function fallback(error) {
    root.removeAttribute("data-immersed");
    next.classList.remove("receiving");
    next.style.visibility = "";
    tl.scrollTrigger.kill();
    tl.revert();
    root.classList.remove("loading", "playing");
    status.textContent =
      "Cena 3D indisponível · continue para conhecer a Soli3";
    ScrollTrigger.refresh();
    if (error) console.warn("Soli3: não foi possível iniciar o WebGL.", error);
  }
  import("./film")
    .then(({ createFilm }) => createFilm(canvas, config, fallback))
    .then((update) => {
      draw = update;
      draw(state.position, bridge.progress);
      root.classList.remove("loading");
      root.classList.add("playing");
    })
    .catch(fallback);
}
