/** Looks the closet can show on the 3D explorers: a light, an outfit wash, a backpack wash. */
export const LOOKS = {
  cabelos: [
    { id: "curto", nome: "Curto" },
    { id: "longo", nome: "Longo" },
    { id: "cacheado", nome: "Cacheado" },
    { id: "trancas", nome: "Tranças" },
  ],
  cabeloCores: ["#3B2417", "#16120E", "#E2B15C", "#C44B24", "#6E3B2A"],
  olhos: ["#5A3A1E", "#2E7A45", "#3A6EBE", "#C8882A", "#241C18"],
  blusas: ["#FFF7EA", "#FF9474", "#98D3FB", "#A5E1C7", "#FFCF56", "#F4EFE6"],
  calcas: ["#3A2E2A", "#2E4A38", "#345A86", "#C6A36E", "#5C3A6A", "#E4DDD2"],
};

const HAIR = ["curto", "longo", "cacheado", "trancas"];

export function explorerSrc(avatar) {
  const gender = avatar.corpo === "menino" ? "boy" : "girl";
  const hair = HAIR.includes(avatar.cabelo) ? avatar.cabelo : (gender === "boy" ? "curto" : "cacheado");
  return `assets/img/avatar-${gender}-${hair}.webp`;
}

/** Paints a 3D explorer (closet, match, or finale) with the saved look. */
export function applyLook(root, avatar, options = {}) {
  const girl = avatar.corpo !== "menino";
  const src = options.src || explorerSrc(avatar);
  const img = options.img ? root.querySelector(options.img) : root.querySelector(".explorer");
  if (img && img.getAttribute("src") !== src) img.src = src;
  root.dataset.hair = avatar.cabelo || "cacheado";
  root.classList.toggle("is-girl", girl);
  root.classList.toggle("is-boy", !girl);
  root.classList.toggle("wears-beret", !!avatar.boina);
  root.style.setProperty("--glow", lighten(avatar.olhos || "#C8882A"));
  root.style.setProperty("--outfit", avatar.blusa || "#FFF7EA");
  root.style.setProperty("--pack", avatar.calca || "#C6A36E");
  root.style.setProperty("--hair", avatar.cabeloCor || "#5C3A28");
  const tint = root.querySelector(".explorer-tint, .look-tint");
  if (tint) {
    const mask = `url("${options.mask || src}")`;
    tint.style.webkitMaskImage = mask;
    tint.style.maskImage = mask;
  }
}

/** Paints the closet mirror with the 3D cutout and the chosen lights. */
export function showExplorer(root, avatar) {
  applyLook(root, avatar);
}

function lighten(hex) {
  const n = Number.parseInt(String(hex).replace("#", ""), 16);
  if (!Number.isFinite(n)) return "#FFCF56";
  const mix = (channel) => Math.round(channel + (255 - channel) * 0.55);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `rgb(${r}, ${g}, ${b})`;
}
