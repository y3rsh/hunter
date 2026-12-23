<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { artwork, reflection } from "../record";

const stage = ref<HTMLDivElement>();
const playing = ref(!matchMedia("(prefers-reduced-motion: reduce)").matches);
let cleanup = () => {};
onUnmounted(() => cleanup());

onMounted(async () => {
  const disc = await artwork();
  if (!stage.value) return;
  const el = stage.value;
  el.append(disc);
  const THREE = await import("three");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!stage.value) return;
  let render = (angle: number, x: number, y: number) => {
    disc.style.transform = `rotateX(${x}rad) rotateY(${y}rad) rotate(${angle}rad) scale(.93)`;
  };
  let dispose = () => {};
  if (context) {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -1.07,
      1.07,
      1.07,
      -1.07,
      0.1,
      10,
    );
    camera.position.z = 4;
    const group = new THREE.Group();
    scene.add(group);
    const edge = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.028, 192, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x090909 }),
    );
    edge.rotation.x = Math.PI / 2;
    group.add(edge);
    function surface(source: HTMLCanvasElement, z: number) {
      const map = new THREE.CanvasTexture(source);
      map.colorSpace = THREE.SRGBColorSpace;
      const mesh = new THREE.Mesh(
        new THREE.CircleGeometry(1, 192),
        new THREE.MeshBasicMaterial({ map, transparent: true }),
      );
      mesh.position.z = z;
      group.add(mesh);
      return mesh;
    }
    const face = surface(disc, 0.015);
    const gloss = surface(reflection(), 0.016);
    const observer = new ResizeObserver(() => {
      const size = Math.min(
        1800,
        el.clientWidth * Math.max(1.5, devicePixelRatio),
      );
      renderer.setSize(size, size, false);
      renderer.render(scene, camera);
    });
    observer.observe(el);
    disc.replaceWith(canvas);
    render = (angle, x, y) => {
      group.rotation.set(x, y, 0);
      face.rotation.z = -angle;
      gloss.rotation.z = (x + y) * 0.45;
      renderer.render(scene, camera);
    };
    dispose = () => {
      observer.disconnect();
      for (const mesh of [face, gloss, edge]) {
        mesh.material.map?.dispose();
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
      renderer.dispose();
    };
  }
  let angle = -0.25,
    last = 0,
    dx = 0,
    dy = 0,
    x = 0,
    y = 0;
  let drag: number | undefined;
  function pointer(event: PointerEvent) {
    const rect = el.getBoundingClientRect();
    dx = (event.clientX - rect.left) / rect.width - 0.5;
    dy = (event.clientY - rect.top) / rect.height - 0.5;
    return Math.atan2(dy, dx);
  }
  const surfaceCanvas = context ? canvas : disc;
  surfaceCanvas.onpointerdown = (e) => {
    surfaceCanvas.setPointerCapture(e.pointerId);
    drag = pointer(e);
  };
  surfaceCanvas.onpointermove = (e) => {
    const next = pointer(e);
    if (drag !== undefined) {
      angle += next - drag;
      drag = next;
    }
  };
  surfaceCanvas.onlostpointercapture = () => {
    drag = undefined;
  };
  surfaceCanvas.onpointerleave = () => {
    dx = dy = 0;
  };
  let frame = 0;
  let visible = true;
  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  });
  observer.observe(el);
  let previousAngle = NaN;
  function tick(now: number) {
    const elapsed = Math.min(50, now - last);
    last = now;
    if (playing.value && drag === undefined) angle += elapsed * 0.00017;
    x += (dy * 0.38 - x) * 0.08;
    y += (dx * 0.38 - y) * 0.08;
    if (
      visible &&
      (previousAngle !== angle ||
        Math.abs(dy * 0.38 - x) + Math.abs(dx * 0.38 - y) > 0.0001)
    ) {
      render(angle, 0.32 + x, -0.42 + y);
      previousAngle = angle;
    }
    frame = requestAnimationFrame(tick);
  }
  tick(0);
  cleanup = () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    dispose();
  };
});
</script>

<template>
  <div class="player">
    <div
      ref="stage"
      class="stage"
      aria-hidden="true"
    />
    <button
      :aria-label="playing ? 'Pause rotation' : 'Start rotation'"
      @click="playing = !playing"
    >
      <svg
        v-if="playing"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M5 4h5v16H5zm9 0h5v16h-5z" />
      </svg>
      <svg v-else><use href="#play" /></svg>
    </button>
  </div>
</template>

<style scoped>
.player {
  position: relative;
  width: 100%;
  aspect-ratio: 1.08;
  isolation: isolate;
}
.player::before {
  content: "";
  position: absolute;
  inset: 87% 13% 0 15%;
  background: radial-gradient(ellipse, #31291f55, transparent 68%);
  filter: blur(10px);
  transform: rotate(-5deg);
}
.stage {
  overflow: clip;
  position: absolute;
  width: 104%;
  left: -2%;
  top: -7%;
}
.stage :deep(canvas) {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  cursor: grab;
  touch-action: pan-y;
}
.stage :deep(canvas:active) {
  cursor: grabbing;
}
button {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 38px;
  height: 38px;
}
@media (max-width: 760px) {
  .player {
    margin-top: 26px;
    max-width: 500px;
  }
}
</style>
