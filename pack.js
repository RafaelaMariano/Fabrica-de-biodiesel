import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { zipSync, unzipSync } from "fflate";

const files = {};
function collect(path) {
  for (const entry of readdirSync(path || ".", { withFileTypes: true })) {
    const name = path + entry.name;
    if (["media/soli3.png", "media/seed.webp", "media/filme", "media/3d/qwantani.hdr"].includes(name)) continue;
    if (
      !path &&
      !/^(dist|media|template-parts|style\.css|[\w-]+\.php)$/.test(name)
    )
      continue;
    if (entry.isDirectory()) collect(name + "/");
    else files["soli3/" + name] = readFileSync(name);
  }
}
collect("");
for (const name of ["logo.png", "logo-cotrijal.svg", "logo-cotripal.webp", "bg_logo_cotrisal.png"]) {
  files["soli3/src/" + name] = readFileSync("src/" + name);
}
for (const font of [
  "@fontsource-variable/dm-sans",
  "@fontsource/instrument-serif",
]) {
  files["soli3/licenses/" + font.split("/")[1] + ".txt"] = readFileSync(
    "node_modules/" + font + "/LICENSE",
  );
}
const zip = zipSync(files);
const check = unzipSync(zip);
for (const name of Object.keys(files)) {
  if (!files[name].equals(check[name])) throw Error(name);
}
writeFileSync("soli3.zip", zip);
console.log("soli3.zip", Object.keys(files).length, "arquivos verificados");
