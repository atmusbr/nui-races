<script setup>
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import TabletLayout from "@components/TabletLayout.vue";
import Toasts from "@components/Toasts.vue";
import Racing from "@views/Racing.vue";
import Results from "@views/Results.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const routeName = computed(() =>
  typeof route.name === "string" ? route.name : "",
);

useNuiEvent("Open", (e) => {
  router.push({ name: "Home" });
  settings.routes = e.Routes;
  settings.player.Name = e.Player.Name;
  settings.player.Passport = e.Player.Passport;
  settings.experience = e.Experience;
  settings.maxRanking = e.MaxRanking;
  settings.display = true;
  fetchNui("Avatar", undefined, "mugshot").then((res) => {
    if (res) settings.player.Avatar = res;
  });
});
useNuiEvent("StartCountdown", (seconds) => {
  settings.countdown.display = true;
  settings.countdown.seconds = seconds;
  settings.startCountdown();
});
useNuiEvent("StopCountdown", () => {
  settings.countdown.display = false;
  if (settings.countdown.interval) {
    clearInterval(settings.countdown.interval);
    settings.countdown.interval = null;
  }
  settings.countdown.seconds = 0;
});
useNuiEvent("Racing", (e) => {
  router.push({ name: "Racing" });
  settings.racing.position = e.Position;
  settings.racing.runners = e.Runners;
  settings.racing.stats.time = e.Stats.Time;
  settings.racing.stats.checkpoint = e.Stats.Checkpoint;
  settings.display = true;
});
useNuiEvent("Results", (e) => {
  router.push({ name: "Results" });
  settings.results = e;
  settings.display = true;
});
useNuiEvent("Notify", (e) => {
  notify({ type: e.Type, title: e.Title, text: e.Message });
});
useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard("Escape", () => {
  if (settings.display) settings.close();
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    vehicles: { variable: "vehicles", default: {} },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="zoom">
      <TabletLayout
        v-if="
          settings.display && routeName !== 'Results' && routeName !== 'Racing'
        "
      />
    </Transition>
    <Racing />
    <Results />
    <Toasts />
  </div>
</template>
