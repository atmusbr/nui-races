import { ref } from "vue";
import { defineStore } from "pinia";
import fetchNui from "@utils/fetchNui";

/**
 * Estado central do tablet de corridas (setup store): jogador, experiência,
 * rotas, corrida em andamento, resultados e contagem regressiva.
 */
export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const player = ref({ Name: "", Lastname: "", Tag: "", Avatar: "", Passport: 0, Points: 0, Admin: false });
  const experience = ref({ Xp: 0, Levels: [] });
  const maxRanking = ref(0);
  const modes = ref({});
  const routes = ref([]);
  const ranks = ref([]);
  const routeCaptureResult = ref(null);
  const routeDraft = ref(null);
  const racing = ref({
    position: 0,
    runners: [],
    stats: { time: 0, checkpoint: { Current: 1, Total: 1 } },
  });
  const results = ref([]);
  const countdown = ref({ display: false, seconds: 0, interval: null });

  const startCountdown = () => {
    countdown.value.interval = setInterval(() => {
      if (countdown.value.seconds <= 0 && countdown.value.interval) {
        clearInterval(countdown.value.interval);
        countdown.value.interval = null;
        return;
      }
      countdown.value.seconds = countdown.value.seconds - 1;
    }, 1000);
  };

  const close = () => {
    fetchNui("Close");
    display.value = false;
  };

  return {
    display,
    player,
    experience,
    maxRanking,
    modes,
    routes,
    ranks,
    routeCaptureResult,
    routeDraft,
    racing,
    results,
    countdown,
    limits: ref({ crew: { min: 0, max: 1 }, profile: { min: 0, max: 1 } }),
    startCountdown,
    close,
  };
});
