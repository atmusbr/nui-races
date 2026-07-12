<script setup>
import { computed, onMounted, ref } from "vue";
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
const loading = ref(true);

const routeName = computed(() =>
  typeof route.name === "string" ? route.name : "",
);

useNuiEvent("Open", (e) => {
  router.push({ name: "Home" });
  settings.player.Name = e.Name;
  settings.player.Lastname = e.Lastname;
  settings.player.Passport = e.Passport;
  settings.player.Tag = e.Tag || "";
  settings.player.Avatar = e.Avatar || "";
  settings.player.Points = e.Points;
  settings.display = true;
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
  settings.racing.stats.time = e.Stats.Time / 1000;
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
  if (settings.display && !["Results", "Racing"].includes(routeName.value)) settings.close();
});

onMounted(() => {
  loading.value = true;
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    shadow: { variable: "shadow", default: true },
    vehicles: { variable: "vehicles", default: {} },
  });
  fetchNui("Config").then((config) => {
    if (!config) return;
    settings.modes = config.Modes;
    settings.routes = config.Routes;
    settings.ranks = config.Ranks;
    settings.maxRanking = config.MaxRanking;
    settings.limits.crew.min = config.Crew.MinLengthName;
    settings.limits.crew.max = config.Crew.MaxLengthName;
    settings.limits.profile.min = config.Profile.MinLengthName;
    settings.limits.profile.max = config.Profile.MaxLengthName;
  }).finally(() => (loading.value = false));
});
</script>

<template>
  <div :class="['size-full flex items-center justify-center transition-opacity', { 'opacity-0 pointer-events-none': loading }]">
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
