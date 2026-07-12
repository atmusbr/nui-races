<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import fetchNui from "@utils/fetchNui";
import formatTime from "@utils/formatTime";
import vehicleName from "@utils/vehicleName";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Ranking from "@icons/Ranking.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const route = useRoute();
const settings = useSettingsStore();

const index = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);
const mode = (Array.isArray(route.params.mode) ? route.params.mode[0] : route.params.mode) || "0";
const loading = ref(true);
const current = ref(null);
const runners = ref([]);
const circuit = computed(() => settings.routes[index]);

const medal = (i) => [TrophyFirst, TrophySecond, TrophyThird][i];

onMounted(() => {
  loading.value = true;
  fetchNui("Ranking", { Mode: mode, Route: index + 1 })
    .then((res) => {
      if (!res) return;
      const { Current, Runners } = res;
      current.value = Current || null;
      runners.value = Runners;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <img
      v-if="circuit"
      :src="`images/routes/${circuit.Image}`"
      class="absolute top-0 left-0 size-full object-cover object-center [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2),rgb(0_0_0/0))] pointer-events-none"
    />
    <PageTitle
      class="relative"
      :icon="Ranking"
      :title="circuit?.Name || 'Ranking de corrida'"
      description="Confira o recorde da corrida, com posições, pilotos e seus veículos."
      back="Routes"
    />
    <div
      v-if="circuit"
      class="relative flex-1 w-full overflow-hidden flex flex-col gap-9"
    >
      <div class="flex-1 overflow-hidden flex flex-col items-stretch gap-4">
        <Loading v-if="loading" text="Buscando lista de corredores..." />
        <Empty
          v-else-if="runners.length <= 0"
          text="Nenhum corredor correu nesta rota ainda."
        />
        <template v-else>
          <div class="flex items-center w-full text-white/50">
            <div class="py-2 px-3 text-center w-[12%] min-w-[12%]">Posição</div>
            <div class="py-2 px-3 text-center flex-1">Nome</div>
            <div class="py-2 px-3 text-center w-[25%] min-w-[25%]">Veículo</div>
            <div class="py-2 px-3 text-center w-[20%] min-w-[20%]">Tempo</div>
          </div>
          <div
            class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
          >
            <div
              v-for="(runner, i) in runners.slice(0, settings.maxRanking)"
              :key="i"
              :class="[
                'flex items-center w-full rounded-md',
                i < 3
                  ? i === 0
                    ? 'bg-gold/30'
                    : i === 1
                      ? 'bg-silver/30'
                      : 'bg-bronze/30'
                  : 'odd:bg-white/5 bg-from/50',
              ]"
            >
              <div
                :class="[
                  'py-2 px-3 text-center w-[12%] min-w-[12%] truncate',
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
              <div class="py-2 px-3 text-center flex-1 overflow-hidden flex items-center justify-center gap-2"><div class="size-8 min-w-8"><img :src="runner.Avatar" class="size-full rounded-full object-cover object-center" @error="$event.target.src='./images/user.svg'" /></div><span class="truncate">{{ runner.Tag ? `[${runner.Tag}] ` : '' }}{{ runner.Name }}</span></div>
              <div class="py-2 px-3 text-center w-[25%] min-w-[25%] truncate">
                {{ vehicleName(runner.Vehicle) }}
              </div>
              <div class="py-2 px-3 text-center w-[20%] min-w-[20%] truncate">
                {{ formatTime(runner.Time) }}
              </div>
            </div>
          </div>
          <div
            v-if="current && current.Position > settings.maxRanking"
            :class="[
              'flex items-center rounded-md border text-center',
              theme.grayscale
                ? 'bg-white/5 border-white/15'
                : 'bg-main/15 border-main/50',
            ]"
          >
            <div class="py-2 px-3 text-center w-[12%] min-w-[12%] truncate">
              {{ current.Position }}
            </div>
            <div class="py-2 px-3 text-center flex-1 overflow-hidden flex items-center justify-center gap-2"><div class="size-8 min-w-8"><img :src="current.Avatar" class="size-full rounded-full object-cover object-center" @error="$event.target.src='./images/user.svg'" /></div><span class="truncate">{{ current.Tag ? `[${current.Tag}] ` : '' }}{{ current.Name }}</span></div>
            <div class="py-2 px-3 text-center w-[25%] min-w-[25%] truncate">
              {{ vehicleName(current.Vehicle) }}
            </div>
            <div class="py-2 px-3 text-center w-[20%] min-w-[20%] truncate">
              {{ formatTime(current.Time) }}
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
