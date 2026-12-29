import "./style.css";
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
  const light = [...document.querySelectorAll(".paper")].some((section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= y && rect.bottom >= y;
  });
  document.body.classList.toggle("light", light);
}
window.addEventListener("scroll", contrast, { passive: true });
contrast();
if (document.querySelector(".hero")) {
  hero(reduced.matches);
  if (!reduced.matches) {
    chapters();
    products();
    ScrollTrigger.sort();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}
reduced.addEventListener("change", () => location.reload());
