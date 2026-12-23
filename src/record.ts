// Draw at high resolution so the narrow grooves survive downsampling.
export async function artwork() {
  const logo = new Image();
  logo.src = "/hm.svg";
  await logo.decode();
  const disc = document.createElement("canvas");
  disc.width = disc.height = 2048;
  const ctx = disc.getContext("2d")!;
  ctx.translate(1024, 1024);
  function ring(radius: number, color: string, width = 1) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.fillStyle = "#101011";
  ctx.fillRect(-1024, -1024, 2048, 2048);
  for (let r = 428; r < 998; r += 3.7) {
    if ([532, 690, 808, 905].some((band) => Math.abs(band - r) < 6)) continue;
    ring(r, "rgba(178,171,165," + (0.07 + Math.random() * 0.26) + ")", 1.5);
    ring(r + 1.6, "#040404");
  }
  for (const r of [376, 386, 408, 421, 1001, 1016, 1021]) ring(r, "#393838", 3);
  ring(180, "#ff5025", 360);
  ring(353, "#141413", 3);
  ring(300, "#141413", 2);
  ring(100, "#be391d", 3);
  ctx.fillStyle = "#151512";
  ctx.textAlign = "center";
  ctx.font = "bold 28px Arial";
  const letters = "HUNTER MCVEY  ✦  HUNTARO  ✦  HUNTER MCVEY  ✦  HUNTARO  ✦  ";
  ctx.save();
  for (const char of letters) {
    ctx.fillText(char, 0, -317);
    ctx.rotate((Math.PI * 2) / letters.length);
  }
  ctx.restore();
  ctx.drawImage(logo, -130, -237, 260, 121);
  ctx.font = "bold 24px Arial";
  ctx.fillText("SIDE A", -193, 9);
  ctx.fillText("33 ⅓", 193, 9);
  for (let i = 0; i < 18; i++) ctx.fillRect(i * 10 - 90, 156, 3 + (i % 5), 46);
  ctx.font = "bold 19px monospace";
  ctx.fillText("HM — 001", 0, 231);
  ring(20, "#111", 10);
  ctx.clearRect(-12, -12, 24, 24);
  ctx.globalCompositeOperation = "destination-out";
  ring(8, "black", 16);
  return disc;
}

export function reflection() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const shine = ctx.createConicGradient(0, 512, 512);
  for (let i = 0; i <= 720; i++) {
    const a = (i * Math.PI) / 360;
    const light = Math.max(0, Math.cos(2 * a - 1.25));
    const value =
      0.02 +
      0.29 * light ** 4 +
      0.16 * light ** 20 +
      0.13 * Math.max(0, Math.cos(2 * a + 1.95)) ** 6;
    shine.addColorStop(i / 720, "rgba(242,241,236," + value + ")");
  }
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(512, 512, 180, 0, Math.PI * 2);
  ctx.fillStyle = "black";
  ctx.fill();
  return canvas;
}
