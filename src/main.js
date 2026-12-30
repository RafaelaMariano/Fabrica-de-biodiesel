import "./style.css";
import "./editorial.css";
import "./explore.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { hero } from "./hero";
import { chapters } from "./chapters";
import { products } from "./products";

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const lenis = reduced.matches ? null : new Lenis({ lerp: 0.13, anchors: true });
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
}
const menu = document.querySelector("#menu");
const button = document.querySelector(".toggle");
function toggle(open) {
  document.body.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
  button.setAttribute("aria-expanded", open);
  button.querySelector("span").textContent = open ? "Fechar" : "Menu";
  for (const el of document.querySelectorAll("main,footer,.bar>a,.skip"))
    el.inert = open;
  if (open) lenis?.stop();
  else {
    lenis?.start();
    button.focus({ preventScroll: true });
  }
}
button.onclick = () => toggle(!document.body.classList.contains("open"));
menu.onclick = (event) => {
  if (event.target.closest("a")) toggle(false);
};
document.addEventListener("keydown", (event) => {
  if (!document.body.classList.contains("open")) return;
  if (event.key === "Escape") toggle(false);
  const last = [...menu.querySelectorAll("a")].pop();
  if (
    event.key === "Tab" &&
    document.activeElement === (event.shiftKey ? button : last)
  ) {
    event.preventDefault();
    (event.shiftKey ? last : button).focus();
  }
});
function contrast() {
  const y = button.getBoundingClientRect().bottom - 15;
  const light = [...document.querySelectorAll(".paper,.partner-strip")].some(
    (section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= y && rect.bottom >= y;
    },
  );
  document.body.classList.toggle("light", light);
  const hero = document.querySelector(".hero");
  const dark = hero && hero.getBoundingClientRect().bottom < y && !light;
  document.body.classList.toggle("dark-chapter", Boolean(dark));
}
window.addEventListener("scroll", contrast, { passive: true });
contrast();
if (document.querySelector(".hero")) {
  hero(reduced.matches);
  // Carrega a maquete apenas quando o visitante se aproxima do complexo.
  const site = document.querySelector("#complexo");
  if (
    site &&
    window.WebGL2RenderingContext &&
    !navigator.connection?.saveData
  ) {
    site.classList.add("reserve-map");
    if (!reduced.matches) site.classList.add("guided");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const { base } = JSON.parse(
          document.querySelector(".hero").dataset.film,
        );
        import("./site-map")
          .then(({ siteMap }) => siteMap(site, base, reduced.matches))
          .then(() => ScrollTrigger.refresh())
          .catch((error) => {
            site.classList.remove("guided", "reserve-map", "has-model");
            site.querySelector(".site-map").hidden = true;
            ScrollTrigger.refresh();
            console.warn("Maquete indisponível", error);
          });
      },
      { rootMargin: "75% 0px" },
    );
    observer.observe(site);
  }
  if (!reduced.matches) {
    chapters();
    products(lenis);
    ScrollTrigger.sort();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}
reduced.addEventListener("change", () => location.reload());
