<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import formatTime from "@utils/formatTime";
import vehicleName from "@utils/vehicleName";
import Scribble from "@icons/Scribble.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const route = useRoute();
const settings = useSettingsStore();
const routeName = computed(() =>
  typeof route.name === "string" ? route.name : "",
);

const medal = (i) => [TrophyFirst, TrophySecond, TrophyThird][i];
</script>

<template>
  <Transition name="fade">
    <div
      v-if="settings.display && routeName === 'Results'"
      class="absolute inset-0 flex items-center justify-center"
    >
      <div
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
      <div
        class="relative w-[70rem] !max-h-[85%] flex flex-col justify-center overflow-hidden"
      >
        <div
          class="h-full overflow-hidden flex flex-col items-center justify-center gap-12 relative"
        >
          <div class="flex flex-col items-center text-center gap-2">
            <div class="flex items-center gap-4">
              <TrophyFirst
                :class="[
                  'w-6 h-6 min-w-6 min-h-6',
                  theme.grayscale ? 'text-white' : 'text-main',
                ]"
              />
              <h1 class="text-xl font-semibold">RESULTADOS</h1>
            </div>
            <p class="text-white/50">
              Parece que a corrida acabou, então não perca tempo e veja o
              resultado dela abaixo.
            </p>
          </div>
          <div
            class="flex-1 w-full overflow-hidden flex flex-col items-stretch gap-4"
          >
            <div class="flex items-center w-full text-white/50">
              <div class="p-3 text-center w-[12%] min-w-[12%]">Posição</div>
              <div class="p-3 text-center flex-1">Nome</div>
              <div class="p-3 text-center w-[25%] min-w-[25%]">Veículo</div>
              <div class="p-3 text-center w-[20%] min-w-[20%]">Tempo</div>
            </div>
            <div
              class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
            >
              <div
                v-for="(result, i) in settings.results"
                :key="i"
                :class="[
                  'flex items-center w-full',
                  i < 3
                    ? 'rounded-md ' +
                      (i === 0
                        ? 'bg-gold/30'
                        : i === 1
                          ? 'bg-silver/30'
                          : 'bg-bronze/30')
                    : 'odd:bg-white/5 odd:rounded',
                ]"
              >
                <div
                  :class="[
                    'p-3 text-center w-[12%] min-w-[12%] truncate',
                    i < 3
                      ? 'flex items-center justify-center ' +
                        (i === 0
                          ? 'text-gold'
                          : i === 1
                            ? 'text-silver'
                            : 'text-bronze')
                      : '',
                  ]"
                >
                  <component :is="medal(i)" v-if="i < 3" class="size-6" />
                  <template v-else>{{ i + 1 }}</template>
                </div>
                <div class="p-3 text-center flex-1 truncate">{{
                  result.Name
                }}</div>
                <div class="p-3 text-center w-[25%] min-w-[25%] truncate">
                  {{ vehicleName(result.Vehicle) }}
                </div>
                <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
                  {{ formatTime(result.Time) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
