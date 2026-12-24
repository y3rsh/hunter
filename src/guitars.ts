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
    s.bezierCurveTo(-103, -3, -98, 58, -71, 111);
    s.bezierCurveTo(-54, 154, -107, 211, -52, 216);
    s.bezierCurveTo(-29, 218, -29, 202, 0, 202);
    s.lineTo(15, 202);
    s.bezierCurveTo(31, 153, 53, 180, 56, 205);
    s.bezierCurveTo(102, 213, 55, 150, 74, 110);
    s.bezierCurveTo(104, 31, 82, -4, 0, 0);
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
    const stain = ctx.createRadialGradient(255, 220, 15, 250, 260, 285);
    ["#ff83e4", "#e845c6", "#9b42dc", "#4b188d"].forEach((color, i) =>
      stain.addColorStop(i / 3, color),
    );
    ctx.fillStyle = stain;
    ctx.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 2) {
      ctx.fillStyle =
        "rgba(49,13,97," + (0.065 + 0.055 * Math.sin(x * 0.84)) + ")";
      ctx.fillRect(x, 0, 1, 512);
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
      [5, blue ? "#bdffff" : "#ffcfef"],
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
  outlined(bodyShape(blue), 20, blue ? "#2250ad" : "#69158c", finish(blue));
  const head = new T.Shape();
  head.moveTo(-12, 435);
  head.lineTo(-17, 450);
  head.lineTo(-17, 505);
  head.quadraticCurveTo(-18, 527, blue ? 23 : 9, 531);
  head.bezierCurveTo(blue ? 8 : 38, 505, 2, 475, 13, 437);
  head.closePath();
  outlined(head, 10, blue ? "#2158cd" : "#faa95d");
  bar(0, 303, 2, 34, 270, 10, ink);
  bar(0, 303, 7, 29, 270, 2, blue ? "#392038" : "#ffbd6f");
  for (const x of [-16, 16]) bar(x, 304, 6, 2, 269, 4, ivory);
  for (let n = 0; n <= 24; n++) {
    const y = 80 + 358 * Math.pow(2, -n / 12);
    bar(0, y, 9, 30, n ? 1.45 : 5, 2, n ? "#e5d7b8" : ivory);
    if ([3, 5, 7, 9, 12, 15, 17, 19, 21, 24].includes(n)) {
      for (const x of n % 12 ? [0] : [-6, 6])
        dot(x, y + (y - 80) * 0.029, 9, 2, blue ? ivory : ink);
    }
  }
  for (const y of [107, 151]) {
    bar(0, y, 4, 51, 26, 6, ink);
    for (const offset of [-5, 5]) {
      bar(
        0,
        y + offset,
        8,
        44,
        10,
        3,
        blue ? (y === 107 ? "#ff143c" : "#299aff") : y === 107 ? ink : ivory,
      );
      for (let n = 0; n < 6; n++)
        dot(n * 5 - 12.5, y + offset, 10, 1.65, blue ? ivory : "#8b6681");
    }
  }
  bar(0, 77, 5, 44, 19, 6, ink);
  bar(0, 77, 9, 41, 16, 3, blue ? brass : "#d9dbff");
  for (let n = 0; n < 6; n++) {
    const y = 451 + n * 12,
      x = n * 5 - 12.5;
    bar(-20, y, -4, 16, 6, 6, brass);
    dot(-10, y, 4, 4, ink);
    dot(-10, y, 6, 2.6, ivory);
    bar(x, 78, 11, 3, 12, 2, "#83543f");
    bar(x, 259, 12, 0.8, 362, 1, "#fffbe8");
    part(
      new T.BoxGeometry(0.85, Math.hypot(y - 438, x + 10), 1).rotateZ(
        Math.atan2(x + 10, y - 438),
      ),
      ivory,
      (x - 10) / 2,
      (y + 438) / 2,
      11,
    );
  }
  for (const [x, y] of [
    [42, 90],
    [52, 60],
  ] as const) {
    dot(x, y, 5, 9, ink);
    dot(x, y, 7, 6, brass);
    dot(x - 2, y + 2, 9, 2, ivory);
  }
  const merged = mergeGeometries(parts);
  model.add(
    new T.Mesh(merged, new T.MeshBasicMaterial({ vertexColors: true })),
  );
  return model;
}
