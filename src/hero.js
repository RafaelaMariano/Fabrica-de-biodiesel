import { entry } from "./journey";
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
  // O trecho rodoviário conserva exatamente a distância de rolagem original.
  const factoryDuration = config.factoryScreens / config.screens;
  const drainDuration = config.drainScreens / config.screens;
  const railDuration = config.railScreens / config.screens;
  const endFilm = entry + factoryDuration,
    railStart = endFilm + drainDuration;
  const total = railStart + railDuration;
  let last = -1;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: root,
      pin: true,
      start: "top top",
      scrub: 0.35,
      end: () => "+=" + Math.round(root.offsetHeight * config.screens * total),
    },
  });
  const state = { time: 0 };
  const clamp = gsap.utils.clamp(0, 1);
  // Tudo deriva do mesmo instante, inclusive ao saltar ou retroceder capítulos.
  function sync() {
    const time = state.time;
    const t =
      Math.min(time, entry) +
      (1 - entry) * clamp((time - entry) / factoryDuration);
    const d = clamp((time - endFilm) / drainDuration);
    const rail = clamp((time - railStart) / railDuration);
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
    root.style.setProperty(
      "--scene-shade",
      1 - 0.78 * clamp((t - 0.7) / 0.06) + 0.78 * clamp((rail - 0.65) / 0.12),
    );
    draw(t, d, rail);
  }
  tl.to(state, { time: total, duration: total, onUpdate: sync }, 0);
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
  tl.to(".hero-foot", { autoAlpha: 0, duration: 0.035 }, entry - 0.035);
  for (const [phase, a, b, key] of config.stages) {
    const factory = phase === "factory";
    const offset = factory ? entry : endFilm,
      duration = factory ? factoryDuration : drainDuration;
    const caption = root.querySelector('[data-stage="' + key + '"]');
    const ramp = duration * Math.min(0.04, (b - a) * 0.2);
    tl.fromTo(
      caption,
      { autoAlpha: 0, y: 22 },
      { autoAlpha: 1, y: 0, duration: ramp },
      offset + a * duration,
    ).to(
      caption,
      { autoAlpha: 0, y: -14, duration: ramp },
      offset + b * duration - ramp,
    );
  }
  tl.fromTo(
    root.querySelector(".rail-story"),
    { autoAlpha: 0, y: 34, clipPath: "inset(0 0 100% 0)" },
    {
      autoAlpha: 1,
      y: 0,
      clipPath: "inset(0 0 0% 0)",
      duration: 0.072,
      ease: "power2.out",
    },
    railStart + railDuration * 0.685,
  );
  function fallback(error) {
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
      sync();
      root.classList.remove("loading");
      root.classList.add("playing");
    })
    .catch(fallback);
}
