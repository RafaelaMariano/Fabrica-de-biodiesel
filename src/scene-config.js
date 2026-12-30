import { entry, unload } from "./journey";
// Ajustes compartilhados. Distâncias em metros e progresso no intervalo de 0 a 1.
export const assets = {
  truck: "graneleiro.glb",
  factory: "complexo.glb",
  hall: "galpao.glb",
  rail: "ferrovia.glb",
  site: "maquete.glb",
};
export const motion = {
  truck: { start: 0.195, arrival: 0.642, distance: 78, wheelRadius: 0.525 },
  rail: { distance: 47 },
  productScroll: "+=320%",
  productHold: 0.48,
};
// Coordenadas relativas ao caminhão. No fim da viagem o eixo traseiro
// estaciona sobre a moega, a 70 m da origem.
export const shots = [
  // tempo, posição da câmera, ponto de interesse, abertura
  [0, [17.1, 4.57, 20.35], [-4.72, 2.64, 0], 32.4],
  [0.095, [7, 6.2, 14], [-2, 3.1, 0], 38],
  [0.18, [-1, 8.1, 10], [-2, 2.85, 0], 42],
  [0.25, [9, 3.4, 13], [1, 2.12, 0], 46],
  [0.32, [11.35, 1.59, 9.25], [3.52, 1.85, 0], 47],
  [0.405, [0, 2.32, 14], [0, 1.94, 0], 47],
  [0.51, [-17, 7.76, 12], [2, 3.35, -2], 43],
  [0.577, [-22, 14, 8], [3, 5.86, -5], 51],
  [0.64, [-19, 6, 6], [-5, 2.56, 0], 47],
  [0.71, [-11.8, 8.8, 3.6], [-7.5, 1.62, 0], 47],
  // Veja o escoamento pelo lado da tampa. Só depois desça em direção à grade.
  [0.744, [-11.62, 3.61, 3.89], [-8.77, 0.87, 0], 43],
  [0.776, [-11.3, 1.92, 2.18], [-8.86, 0.72, 0], 42],
  [unload.landed, [-10.66, 1.69, 1.51], [-9.03, 0.37, 0], 45],
  [0.82, [-9.21, 1.08, 0.49], [-9.032, 0.09, 0], 48],
  [entry, [-9.032, 0.55, 0.13], [-9.032, 0.09, 0], 48],
];
// Cor base, metal exposto, rugosidade máxima e intensidade do microrrelevo.
export const finishes = {
  "Inox escovado": [0xc6d0d2, 0.89, 0.34, 0.084],
  "Ferro fundido": [0x22505b, 0.48, 0.51, 0.22],
  Concreto: [0xa19b90, 0, 0.985, 1.07],
  Marfim: [0xfffdf8, 0.06, 0.254, 0.048],
  "Para-brisa": [0x08212a, 0, 0.145, 0.013],
  Vidro: [0x13252b, 0.24, 0.17, 0.04],
  Petróleo: [0x007c79, 0.19, 0.42, 0.145],
  Nervuras: [0x187774, 0.18, 0.5, 0.163],
  Pneu: [0x191c1f, 0.0, 1, 0.47],
  Chassi: [0x303439, 0.58, 0.68, 0.46],
  Grade: [0x0f1519, 0.085, 0.764, 0.235],
  Alumínio: [0xbfc1bd, 0.93, 0.51, 0.28],
  Cromado: [0xd2d4d0, 1, 0.26, 0.085],
  Zinco: [0xb3b9b8, 0.815, 0.69, 0.38],
  Segurança: [0xdb9839, 0.25, 0.62, 0.4],
};
