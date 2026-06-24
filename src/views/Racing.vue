<script setup>
import { computed, watch } from "vue";
import { useRoute } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import formatTime from "@utils/formatTime";
import RacingStats from "@components/RacingStats.vue";
import Clock from "@icons/Clock.vue";
import Flag from "@icons/Flag.vue";

const route = useRoute();
const settings = useSettingsStore();
const routeName = computed(() =>
  typeof route.name === "string" ? route.name : "",
);

const visibleRunners = computed(() => {
  const runners = settings.racing.runners;
  const pos = settings.racing.position;
  const len = runners.length;
  if (len <= 5) return runners.map((r, i) => ({ ...r, Position: i + 1 }));
  let start, end;
  if (pos <= 3) {
    start = 0;
    end = 4;
  } else if (pos > len - 3) {
    start = len - 5;
    end = len - 1;
  } else {
    start = pos - 3;
    end = pos + 1;
  }
  return runners
    .slice(start, end + 1)
    .map((r, i) => ({ ...r, Position: start + i + 1 }));
});

// Fecha o overlay quando a contagem chega a 0 (mostra "GO!" por ~1s).
// A decrementação dos segundos é feita por `settings.startCountdown`.
watch(
  () => settings.countdown.seconds,
  (seconds) => {
    if (settings.countdown.display && seconds <= 0) {
      setTimeout(() => {
        settings.countdown.display = false;
      }, 1000);
    }
  },
);
</script>

<template>
  <div class="flex items-center justify-center w-full h-full p-16">
    <div class="w-full flex items-center justify-between">
      <Transition name="fade">
        <div
          v-if="settings.countdown.display"
          class="absolute top-0 left-0 z-50 w-full h-full flex items-center justify-center bg-default"
        >
          <div
            :class="[
              'text-9xl relative z-50',
              {
                'font-black': settings.countdown.seconds == 0,
                'font-bold': settings.countdown.seconds == 1,
                'font-medium': settings.countdown.seconds == 2,
                'font-extralight': settings.countdown.seconds >= 3,
              },
            ]"
          >
            <template v-if="settings.countdown.seconds > 0">{{
              settings.countdown.seconds
            }}</template>
            <template v-if="settings.countdown.seconds <= 0"> GO! </template>
          </div>
          <div
            class="rounded-full w-[35rem] h-[35rem] bg-gradient-radial from-root/70 to-root/0 to-70% absolute z-10"
          ></div>
          <div
            class="rounded-full w-[35rem] h-[35rem] bg-gradient-radial from-[#9D9D9D]/50 to-[#9D9D9D]/0 to-70% absolute z-0 -translate-x-32 -translate-y-32"
          ></div>
          <div
            class="rounded-full w-96 h-96 bg-gradient-radial from-[#9D9D9D]/50 to-[#9D9D9D]/0 to-70% absolute z-0 translate-x-20 translate-y-16"
          ></div>
        </div>
      </Transition>
      <Transition name="fade-left">
        <div
          v-if="settings.display && routeName === 'Racing'"
          class="relative z-10 flex flex-col items-stretch gap-4"
        >
          <div class="relative flex items-center gap-2 drop-shadow-light">
            <p class="italic font-semibold text-6xl">{{
              settings.racing.position
            }}</p>
            <p class="italic text-white/30 text-xl">/</p>
            <p class="italic text-white/30 text-xl">{{
              settings.racing.runners.length
            }}</p>
          </div>
          <div class="relative flex flex-col items-stretch gap-2 max-w-96">
            <div
              v-for="runner in visibleRunners"
              :key="runner.Position"
              :class="[
                'rounded-md py-4 pl-7 pr-5 flex items-center gap-3 relative font-semibold ml-3 bg-from/50',
                runner.Position === settings.racing.position
                  ? ''
                  : 'opacity-50',
              ]"
            >
              <div
                :class="[
                  'absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 rounded-md size-6 flex items-center justify-center text-sm',
                  theme.grayscale
                    ? 'bg-white text-from'
                    : 'bg-main text-mainText',
                ]"
              >
                {{ runner.Position }}
              </div>
              {{ runner.Name }}
            </div>
          </div>
        </div>
      </Transition>
      <Transition name="fade-right">
        <div
          v-if="settings.display && routeName === 'Racing'"
          class="relative z-10 flex flex-col items-stretch gap-2"
        >
          <RacingStats
            :icon="Clock"
            :description="formatTime(settings.racing.stats.time)"
          />
          <RacingStats
            :icon="Flag"
            :description="`${settings.racing.stats.checkpoint.Current}/${settings.racing.stats.checkpoint.Total}`"
          />
        </div>
      </Transition>
    </div>
  </div>
</template>
