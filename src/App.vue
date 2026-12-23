<script setup lang="ts">
import { ref } from "vue";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/space-grotesk/latin-600.css";
import RecordPlayer from "./components/RecordPlayer.vue";
import "./style.css";

const channel = "https://www.youtube.com/@huntaro13";
const videos = [
  { id: "DJiQMa1jbGo", title: "Sultans of Swing", type: "Dire Straits cover" },
  { id: "1JTBgh7JU7k", title: "The Other Side", type: "Full EP", square: true },
  { id: "6nSN5KH5c_s", title: "Rose Moon", type: "Guitar playthrough" },
  { id: "vriefZ5iwhg", title: "Birds", type: "Guitar playthrough" },
  { id: "_6PfTTvhNXA", title: "Carnation", type: "Full album", square: true },
  { id: "ddwSNFKObDU", title: "Tracks", type: "Guitar playthrough" },
];
const shelf = ref<HTMLElement>();
function move(direction: number) {
  const row = shelf.value!;
  const end = row.scrollWidth - row.clientWidth;
  const step =
    row.children[1]!.getBoundingClientRect().left -
    row.children[0]!.getBoundingClientRect().left;
  if (direction > 0 && row.scrollLeft >= end - 1) row.scrollLeft = 0;
  else if (direction < 0 && row.scrollLeft <= 1) row.scrollLeft = end;
  else row.scrollBy({ left: direction * step });
}
</script>

<template>
  <svg
    width="0"
    height="0"
    style="position: absolute"
    aria-hidden="true"
  >
    <symbol
      id="external"
      viewBox="0 0 24 24"
    >
      <path
        d="M5 19 19 5M5 5h14v14"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
      />
    </symbol>
    <symbol
      id="play"
      viewBox="0 0 24 24"
    >
      <path
        d="M5 3v18l16-9z"
        fill="currentColor"
      />
    </symbol>
  </svg>
  <header>
    <img
      src="/hm.svg"
      alt="HM"
      width="72"
    >
    <nav>
      <a href="#music">Music</a>
      <a href="mailto:huntermcveyguitar@gmail.com">Contact</a>
      <a
        class="channel"
        :href="channel"
        target="_blank"
        rel="noopener"
      >YouTube <svg><use href="#external" /></svg></a>
    </nav>
  </header>
  <main>
    <section class="hero">
      <div class="intro">
        <div class="role">
          <span
            class="wave"
            aria-hidden="true"
          ><i
            v-for="n in [8, 16, 26, 13, 21, 10, 5]"
            :key="n"
            :style="{ height: n + 'px' }"
          /></span>Guitarist &amp; Producer
        </div>
        <h1>Hunter<br>McVey</h1>
        <a
          class="listen"
          :href="channel + '/videos'"
          target="_blank"
          rel="noopener"
        ><svg><use href="#play" /></svg>Listen on YouTube</a>
      </div>
      <RecordPlayer />
    </section>
    <section id="music">
      <div class="section-heading">
        <h2>Selected music</h2>
        <button
          v-for="direction in [-1, 1]"
          :key="direction"
          :aria-label="direction < 0 ? 'Previous video' : 'Next video'"
          @click="move(direction)"
        >
          <svg
            viewBox="0 0 24 24"
            :style="{ transform: 'scaleX(' + direction + ')' }"
          >
            <path
              d="M2 12h19m-8-8 8 8-8 8"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            />
          </svg>
        </button>
      </div>
      <div
        ref="shelf"
        class="shelf"
      >
        <a
          v-for="video in videos"
          :key="video.id"
          :href="'https://www.youtube.com/watch?v=' + video.id"
          target="_blank"
          rel="noopener"
        >
          <div class="cover">
            <img
              :class="{ square: video.square }"
              :src="'/music/' + video.id + '.jpg'"
              alt=""
            >
            <span><svg><use href="#play" /></svg></span>
          </div>
          <h3>
            {{ video.title }} <svg><use href="#external" /></svg>
          </h3>
          {{ video.type }}
        </a>
      </div>
    </section>
  </main>
  <footer>
    © {{ new Date().getFullYear() }} Hunter McVey
    <a href="mailto:huntermcveyguitar@gmail.com">huntermcveyguitar@gmail.com</a>
  </footer>
</template>
