export function tintToURL(img, hex) {
  const canvas = document.createElement("canvas");
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);
  const frame = ctx.getImageData(0, 0, w, h);
  const d = frame.data;
  const tint = hexToRgb(hex);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const lum = d[i] / 255;
    const shade = 0.42 + lum * 0.9;
    d[i] = Math.min(255, tint.r * shade);
    d[i + 1] = Math.min(255, tint.g * shade);
    d[i + 2] = Math.min(255, tint.b * shade);
  }
  ctx.putImageData(frame, 0, 0);
  return canvas.toDataURL("image/webp", 0.92);
}

function hexToRgb(hex) {
  const n = hex.replace("#", "");
  return {
    r: parseInt(n.slice(0, 2), 16),
    g: parseInt(n.slice(2, 4), 16),
    b: parseInt(n.slice(4, 6), 16),
  };
}
