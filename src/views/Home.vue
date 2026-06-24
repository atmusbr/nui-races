<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import { formatNumber as format } from "@utils/formatNumber";
import fetchNui from "@utils/fetchNui";
import vTooltip from "@directives/tooltip";
import PageTitle from "@components/PageTitle.vue";
import Car from "@icons/Car.vue";
import Ranking from "@icons/Ranking.vue";

const settings = useSettingsStore();

const level = computed(() =>
  Math.max(
    0,
    settings.experience.Levels.findLastIndex(
      (e) => settings.experience.Xp >= e,
    ),
  ),
);
const nextXp = computed(
  () =>
    settings.experience.Levels[level.value + 1] ??
    settings.experience.Levels[settings.experience.Levels.length - 1],
);
const radius = 20.5;
const circumference = 2 * Math.PI * radius;
const progress = computed(() => {
  const xp = settings.experience.Xp;
  const cur = settings.experience.Levels[level.value] || 0;
  const nxt = nextXp.value || 0;
  return cur === nxt ? 100 : Math.min(100, ((xp - cur) / (nxt - cur)) * 100);
});

const run = (index) => {
  fetchNui("Run", { Route: index + 1 });
  settings.display = false;
};
</script>

<template>
  <div>
    <PageTitle
      :icon="Car"
      title="Corridas"
      description="Selecione o circuito de corrida abaixo para iniciar a corrida e competir contra outros corredores."
    >
      <template #append>
        <div class="flex items-center gap-5 w-56 max-w-56 overflow-hidden">
          <div class="relative">
            <svg class="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                class="stroke-white/5"
                :r="radius"
                cx="22"
                cy="22"
                fill="transparent"
                stroke-width="3"
              />
              <circle
                :r="radius"
                cx="22"
                cy="22"
                fill="transparent"
                stroke-width="3"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="circumference * ((100 - progress) / 100)"
                :class="[
                  'transition-all',
                  theme.grayscale ? 'stroke-white' : 'stroke-main',
                ]"
              />
            </svg>
            <p
              class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 font-semibold"
            >
              {{ level }}
            </p>
          </div>
          <div class="flex-1 space-y-1 overflow-hidden">
            <div class="flex items-end justify-between gap-3 text-sm">
              <p class="font-semibold">Level</p>
              <p class="text-white/50 whitespace-nowrap truncate">
                {{ format(settings.experience.Xp) }} XP
              </p>
            </div>
            <div class="rounded h-1.5 w-full bg-white/5 overflow-hidden">
              <div
                :class="[
                  'h-full rounded',
                  theme.grayscale ? 'bg-white' : 'bg-main',
                ]"
                :style="{ width: progress + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </template>
    </PageTitle>
    <div
      class="flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-4 gap-4 auto-rows-min"
    >
      <div
        v-for="(route, index) in settings.routes"
        :key="`route-${index}`"
        class="relative w-full ring-1 ring-white/5 rounded-lg transition flex flex-col p-4 overflow-hidden hover:bg-main/20 hover:ring-main"
      >
        <div class="absolute top-0 left-0 w-full h-36">
          <img
            :src="`images/routes/${route.Image}`"
            class="w-full h-full object-cover object-center [mask-image:linear-gradient(to_bottom,rgb(0_0_0)30%,rgb(0_0_0/0)100%)]"
          />
        </div>
        <h1 class="relative mt-24 font-bold text-lg">{{ route.Name }}</h1>
        <div class="flex items-end justify-between">
          <div>
            <p class="text-white/50 text-xs"
              >{{ route.Coords.length }} checkpoints</p
            >
            <p class="text-white/50 text-xs"
              >{{ route.Positions.length }} corredores</p
            >
          </div>
          <button
            class="text-white/50 text-sm transition-colors hover:text-white p-1"
            @click="run(index)"
          >
            Selecionar
          </button>
        </div>
        <router-link
          v-tooltip="'Visualizar Recordes'"
          :to="{ name: 'Records', params: { id: index } }"
          class="absolute top-2 right-2 size-6 min-w-6 rounded-md flex items-center justify-center transition-colors text-white/75 hover:text-white bg-from/50 hover:bg-main hover:text-mainText"
        >
          <Ranking class="size-4" />
        </router-link>
      </div>
    </div>
  </div>
</template>
