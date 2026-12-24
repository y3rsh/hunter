import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const ink = "#100e29",
  ivory = "#fff5c8",
  brass = "#ffad3e";

function bodyShape(blue: boolean) {
  const s = new T.Shape();
  s.moveTo(0, 0);
  if (blue) {
    s.bezierCurveTo(-93, -5, -100, 55, -73, 112);
    s.bezierCurveTo(-54, 155, -103, 203, -55, 239);
    s.bezierCurveTo(-62, 191, -39, 172, -17, 179);
    s.lineTo(17, 179);
    s.bezierCurveTo(24, 136, 64, 151, 63, 207);
    s.bezierCurveTo(93, 177, 60, 148, 73, 111);
    s.bezierCurveTo(101, 50, 92, -3, 0, 0);
  } else {
    s.bezierCurveTo(-93, -2, -100, 51, -67, 113);
    s.bezierCurveTo(-44, 155, -84, 173, -68, 206);
    s.bezierCurveTo(-51, 232, -27, 207, -13, 207);
    s.lineTo(14, 207);
    s.bezierCurveTo(11, 168, 44, 165, 51, 201);
    s.bezierCurveTo(58, 226, 79, 206, 72, 180);
    s.bezierCurveTo(67, 154, 50, 146, 69, 109);
    s.bezierCurveTo(102, 50, 87, -3, 0, 0);
  }
  return s;
}

// Flowing paint bands and translucent wood stain, in body coordinates.
function finish(blue: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const palette = [
    "#0b2073",
    "#184ddd",
    "#278eff",
    "#63eaff",
    "#defcff",
    "#ffffff",
    "#b8dbff",
    "#163093",
    "#ff73a5",
    "#f9edff",
    "#384ac5",
  ];
  if (blue) {
    const { sin, cos } = Math;
    for (let i = -120; i < 650; i += 2) {
      ctx.beginPath();
      for (let y = 0; y <= 512; y += 2) {
        const a =
          i + 35 * sin(y * 0.015 + i * 0.012) + 20 * cos(0.023 * y - 0.01 * i);
        const x =
          a + 15 * sin(0.034 * a + 0.03 * y) + 7 * cos(0.06 * y - 0.04 * a);
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        palette[
          Math.floor(
            i * 0.085 + 14 + 1.6 * sin(i * 0.11) + 0.45 * cos(i * 0.52),
          ) % palette.length
        ]!;
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  } else {
    const stain = ctx.createRadialGradient(287, 293, 10, 268, 279, 265);
    ["#975161", "#713b51", "#4b2844", "#27172e"].forEach((color, i) =>
      stain.addColorStop(i / 3, color),
    );
    ctx.fillStyle = stain;
    ctx.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 2) {
      ctx.fillStyle =
        "rgba(18,7,26," + (0.065 + 0.055 * Math.sin(x * 0.84)) + ")";
      ctx.fillRect(x, 0, 1, 512);
    }
    // Seed the metallic flecks so the finish stays consistent across renders.
    let seed = 712;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    // Broken horizontal figuring beneath the fine copper and violet flecks.
    for (let i = 0; i < 4600; i++) {
      const x = random() * 512,
        y = random() * 512;
      ctx.globalAlpha = 0.05 + random() * 0.21;
      ctx.fillStyle = random() < 0.5 ? "#ffbd9a" : "#1c0b2b";
      ctx.fillRect(
        x,
        y + Math.sin(x / 22) * 3,
        3 + random() * 26,
        1 + random() * 5,
      );
    }
    for (let i = 0; i < 21000; i++) {
      const x = random() * 512,
        y = random() * 512;
      const size = 0.7 + random() ** 4 * 3.6;
      ctx.globalAlpha = 0.1 + random() ** 3 * 0.65;
      ctx.fillStyle = random() < 0.5 ? "#ffba9b" : "#d6aed8";
      ctx.fillRect(x, y, size, size);
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.offset.set(0.5, 0.01);
  map.repeat.set(1 / 200, 1 / 250);
  return map;
}

export function guitar(blue: boolean) {
  const model = new T.Group();
  const parts: T.BufferGeometry[] = [];
  function part(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    const c = new T.Color(color);
    const rgb = new Float32Array(g.attributes.position!.count * 3);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(g.translate(x, y - 260, z));
  }
  function bar(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    part(new T.BoxGeometry(w, h, d), color, x, y, z);
  }
  function dot(x: number, y: number, z: number, r: number, color: string) {
    part(
      new T.CylinderGeometry(r, r, 2, 16).rotateX(Math.PI / 2),
      color,
      x,
      y,
      z,
    );
  }
  function outlined(
    shape: T.Shape,
    depth: number,
    color: string,
    map?: T.Texture,
  ) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 1.5,
      bevelSize: 1.5,
      bevelSegments: 2,
    });
    geo.translate(0, -260, -depth);
    const face = new T.MeshBasicMaterial(map ? { map } : { color });
    const side = new T.MeshStandardMaterial({ color, roughness: 0.55 });
    model.add(new T.Mesh(geo, [face, side]));
    // Two stepped rims keep the silhouette legible against the stars.
    for (const [size, tone] of [
      [3, ink],
      [5, blue ? "#bdffff" : "#dbbddf"],
    ] as const) {
      const rim = new T.ExtrudeGeometry(shape, {
        depth,
        bevelSize: size,
        bevelThickness: 1,
        bevelSegments: 1,
      });
      rim.translate(0, -260, -depth - size);
      model.add(new T.Mesh(rim, new T.MeshBasicMaterial({ color: tone })));
    }
  }
  outlined(bodyShape(blue), 20, blue ? "#2250ad" : "#241322", finish(blue));
  const head = new T.Shape();
  head.moveTo(-12, 435);
  if (blue) {
    head.lineTo(-17, 450);
    head.lineTo(-17, 505);
    head.quadraticCurveTo(-18, 527, 23, 531);
    head.bezierCurveTo(8, 505, 2, 475, 13, 437);
  } else {
    head.lineTo(-19, 445);
    head.lineTo(0, 520);
    head.bezierCurveTo(4, 539, 30, 530, 17, 506);
    head.bezierCurveTo(26, 484, 10, 465, 13, 435);
  }
  head.closePath();
  outlined(head, 10, blue ? "#2158cd" : "#a95332");
  bar(0, 303, 2, 34, 270, 10, ink);
  bar(0, 303, 7, 29, 270, 2, blue ? "#392038" : "#dd9260");
  for (const x of [-16, 16])
    bar(x, 304, 6, 2, 269, 4, blue ? ivory : "#ae603b");
  for (let n = 0; n <= (blue ? 24 : 22); n++) {
    const y = 80 + 358 * Math.pow(2, -n / 12);
    bar(
      0,
      y,
      9,
      30,
      n ? 1.45 : 5,
      2,
      n ? (blue ? "#e5d7b8" : "#754438") : ivory,
    );
    if ([3, 5, 7, 9, 12, 15, 17, 19, 21, 24].includes(n)) {
      for (const x of n % 12 ? [0] : [-6, 6])
        dot(x, y + (y - 80) * 0.029, 9, 2, blue ? ivory : ink);
    }
  }
  if (blue) {
    for (const y of [107, 151]) {
      bar(0, y, 4, 51, 26, 6, ink);
      for (const offset of [-5, 5]) {
        bar(0, y + offset, 8, 44, 10, 3, y === 107 ? "#ff143c" : "#299aff");
        for (let n = 0; n < 6; n++)
          dot(n * 5 - 12.5, y + offset, 10, 1.65, ivory);
      }
    }
    bar(0, 77, 5, 44, 19, 6, ink);
    bar(0, 77, 9, 41, 16, 3, brass);
  } else {
    // Black single-coils, bridge plate and the separate vertical control plate.
    bar(0, 161, 5, 38, 11, 5, ink);
    bar(0, 165, 9, 34, 1.5, 2, "#bab7ca");
    for (const x of [-17, 17]) dot(x, 161, 9, 1.5, ivory);
    bar(0, 91, 5, 43, 49, 5, "#c7bdd1");
    bar(0, 91, 8, 40, 46, 2, "#504655");
    part(new T.BoxGeometry(37, 10, 2).rotateZ(-0.32), ink, 0, 99, 10);
    for (let x = -12.5; x <= 12.5; x += 5) {
      dot(x, 99 - x * 0.33, 11, 1.5, ivory);
    }
    bar(49, 74, 4, 18, 68, 4, ink);
    for (const y of [40, 108]) dot(49, y, 5, 9, ink);
    bar(49, 98, 7, 2, 22, 2, "#e4b597");
    dot(49, 91, 9, 3, "#686070");
  }
  for (let n = 0; n < 6; n++) {
    const y = 451 + n * 12,
      x = n * 5 - 12.5;
    const post = blue ? -10 : -10 + n * 3;
    bar(post - 10, y, -4, 16, 6, 6, blue ? brass : ink);
    dot(post, y, 4, 4, ink);
    dot(post, y, 6, 2.6, ivory);
    bar(x, 78, 11, 3, 12, 2, blue ? "#83543f" : "#cfac72");
    bar(x, 259, 12, 0.8, 362, 1, "#fffbe8");
    part(
      new T.BoxGeometry(0.85, Math.hypot(y - 438, x - post), 1).rotateZ(
        Math.atan2(x - post, y - 438),
      ),
      ivory,
      (x + post) / 2,
      (y + 438) / 2,
      11,
    );
  }
  const controls = blue
    ? ([
        [42, 90],
        [52, 60],
      ] as const)
    : ([
        [49, 74],
        [49, 45],
      ] as const);
  for (const [x, y] of controls) {
    dot(x, y, 5, 9, ink);
    dot(x, y, 7, 6, blue ? brass : "#b8bccd");
    if (!blue) dot(x, y - 1, 9, 5, "#282333");
    dot(x - 2, y + 2, 10, 2, ivory);
  }
  const merged = mergeGeometries(parts);
  model.add(
    new T.Mesh(merged, new T.MeshBasicMaterial({ vertexColors: true })),
  );
  return model;
}
