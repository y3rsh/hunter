<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";

const stage = ref<HTMLDivElement>();
const playing = ref(!matchMedia("(prefers-reduced-motion: reduce)").matches);
let cleanup = () => {};
onUnmounted(() => cleanup());

onMounted(async () => {
  const el = stage.value!;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  let render: (angle: number, time: number, tilt: number) => void = (angle) => {
    el.querySelector("img")!.style.transform = `rotate(${angle}rad)`;
  };
  let dispose = () => {};
  if (context) {
    const [T, { guitar }] = await Promise.all([
      import("three"),
      import("../guitars"),
    ]);
    if (!stage.value) return;
    const renderer = new T.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    });
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-315, 315, 315, -315, 1, 1500);
    camera.position.z = 800;
    const light = new T.DirectionalLight(0xffeaff, 3);
    light.position.set(-2, 4, 3);
    const pair = new T.Group();
    const blue = guitar(true),
      purple = guitar(false);
    pair.add(blue, purple);
    scene.add(pair, light, new T.AmbientLight(0xc4caff, 1.6));
    function resize() {
      const size = Math.min(
        1600,
        el.clientWidth * Math.max(1.5, devicePixelRatio),
      );
      renderer.setSize(size, size, false);
      renderer.render(scene, camera);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    render = (angle, time, tilt) => {
      pair.rotation.z = -0.76 - angle;
      const drift = Math.sin(time * 1.3);
      blue.position.set(-70 + 6 * drift, 9 * drift, 22);
      purple.position.set(70 - 6 * drift, -9 * drift, -22);
      blue.rotation.set(
        0.18 * drift,
        0.24 + tilt + 0.17 * Math.sin(time),
        0.065 * drift,
      );
      purple.rotation.set(
        -0.16 * drift,
        -0.26 + tilt - 0.21 * Math.sin(time),
        Math.PI + 0.075 * drift,
      );
      renderer.render(scene, camera);
    };
    resize();
    el.replaceChildren(canvas);
    dispose = () => {
      observer.disconnect();
      pair.traverse((object) => {
        if (object instanceof T.Mesh) {
          object.geometry.dispose();
          for (const m of [object.material].flat()) {
            m.map?.dispose();
            m.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }
  let angle = 0,
    time = 0,
    tilt = 0,
    target = 0,
    last = 0,
    frame = 0,
    visible = true,
    dirty = true;
  let drag: number | undefined;
  function pointer(event: PointerEvent) {
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    target = x * 0.85;
    return Math.atan2(y, x);
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = pointer(e);
  };
  el.onpointermove = (e) => {
    const next = pointer(e);
    if (drag !== undefined) {
      angle += next - drag;
      drag = next;
      dirty = true;
    }
  };
  el.onlostpointercapture = () => {
    drag = undefined;
    target = 0;
  };
  el.onpointerleave = () => {
    target = 0;
  };
  const viewport = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  });
  viewport.observe(el);
  function tick(now: number) {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    if (visible) {
      if (playing.value && drag === undefined) {
        time += dt;
        angle += dt * 0.19;
        dirty = true;
      }
      if (Math.abs(target - tilt) > 0.001) {
        tilt += (target - tilt) * 0.1;
        dirty = true;
      }
      if (dirty) {
        render(angle, time, tilt);
        dirty = false;
      }
    }
    frame = requestAnimationFrame(tick);
  }
  tick(0);
  cleanup = () => {
    viewport.disconnect();
    cancelAnimationFrame(frame);
    dispose();
  };
});
</script>

<template>
  <div
    class="orbit"
    :class="{ paused: !playing }"
  >
    <div
      ref="stage"
      class="stage"
      role="img"
      aria-label="Hunter’s blue marbled and purple electric guitars orbiting a spiral galaxy with the Cancer constellation behind them"
    >
      <img
        src="/guitars.webp"
        alt=""
      >
    </div>
    <div
      class="sparkles"
      aria-hidden="true"
    >
      <i /><i /><i />
    </div>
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
.orbit {
  position: relative;
  width: 100%;
  aspect-ratio: 1.08;
  isolation: isolate;
}
.orbit::before,
.stage {
  position: absolute;
  width: 102%;
  left: -1%;
  top: -5%;
  aspect-ratio: 1;
}
.orbit::before {
  content: "";
  background:
    url(/cancer.svg) 39% 20% / 21% auto no-repeat,
    url(/galaxy.webp) center / contain no-repeat;
  animation: float 10s ease-in-out infinite alternate;
}
@keyframes float {
  from {
    transform: rotate(-4deg);
  }
  to {
    transform: rotate(5deg);
  }
}
.paused::before {
  animation-play-state: paused;
}
.stage {
  overflow: clip;
  touch-action: pan-y pinch-zoom;
  cursor: var(--pick, grab);
  border-radius: 50%;
  user-select: none;
}
.stage:active {
  cursor: var(--pick, grabbing);
}
.stage :deep(canvas),
.stage img {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  pointer-events: none;
}
.sparkles i {
  position: absolute;
  width: 6%;
  aspect-ratio: 0.7;
  background: white;
  clip-path: polygon(
    50% 0,
    57% 40%,
    100% 50%,
    57% 60%,
    50% 100%,
    43% 60%,
    0 50%,
    43% 40%
  );
  animation: twinkle 3.4s infinite ease-in-out;
  pointer-events: none;
}
.sparkles i:first-child {
  left: 23%;
  top: 61%;
}
.sparkles i:nth-child(2) {
  right: 18%;
  top: 29%;
  animation-delay: -1.8s;
}
.sparkles i:last-child {
  right: 40%;
  top: 70%;
  animation-delay: -0.7s;
  width: 4%;
}
@keyframes twinkle {
  0%,
  65%,
  100% {
    transform: scale(0);
  }
  80% {
    transform: scale(1);
  }
}
.paused .sparkles i {
  animation-play-state: paused;
}
button {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 38px;
  height: 38px;
  background: #f6f3eb;
}
@media (max-width: 760px) {
  .orbit {
    margin: 42px 0 20px;
    max-width: 500px;
  }
}
</style>
