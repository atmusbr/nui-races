<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import fetchNui from "@utils/fetchNui";
import vTooltip from "@directives/tooltip";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Ranking from "@icons/Ranking.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const settings = useSettingsStore();
const loading = ref(true);
const data = ref({});

const medal = (pos) => [TrophyFirst, TrophySecond, TrophyThird][pos - 1];

const ranking = computed(() => {
  const acc = {};
  Object.values(data.value).forEach((list) => {
    const sorted = [...list].sort((a, b) => a.Points - b.Points);
    sorted.forEach((entry, idx) => {
      const key = String(entry.Passport);
      if (!acc[key])
        acc[key] = { Name: entry.Name, Passport: entry.Passport, Counts: {} };
      const pos = idx + 1;
      acc[key].Counts[pos] = (acc[key].Counts[pos] || 0) + 1;
      acc[key].Name = entry.Name;
    });
  });
  const arr = Object.values(acc);
  const maxPos = arr.length
    ? Math.max(0, ...arr.flatMap((o) => Object.keys(o.Counts).map(Number)))
    : 0;
  const result = arr.map((o) => ({
    Passport: o.Passport,
    Name: o.Name,
    Positions: Array.from({ length: maxPos }, (_, i) => o.Counts[i + 1] || 0),
    Position: 0,
  }));
  result.sort((a, b) => {
    for (let r = 0; r < maxPos; r++) {
      const bb = b.Positions[r] ?? 0;
      const aa = a.Positions[r] ?? 0;
      if (bb !== aa) return bb - aa;
    }
    return 0;
  });
  result.forEach((e, i) => (e.Position = i + 1));
  return result;
});
const myRank = computed(
  () =>
    ranking.value.find((e) => e.Passport === settings.player.Passport) ?? null,
);

onMounted(() => {
  loading.value = true;
  fetchNui("RankingGlobal")
    .then((res) => {
      if (res) data.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Ranking"
      title="Ranking Geral de Corridas"
      description="Confira abaixo os recordes das corridas. Veja a posição, o nome dos corredores, seus veículos e os tempos registrados."
    />
    <div class="flex-1 w-full flex flex-col overflow-hidden gap-4">
      <Loading v-if="loading" text="Buscando lista de corredores..." />
      <Empty
        v-else-if="ranking.length === 0"
        text="Nenhum corredor correu ainda."
      />
      <template v-else>
        <div class="flex items-center w-full text-white/50">
          <div class="p-3 text-center w-[12%] min-w-[12%]">Posição</div>
          <div class="p-3 text-center flex-1">Nome</div>
          <div
            v-tooltip="'Quantidade de vezes que ficou em 1° lugar'"
            class="p-3 w-[14%] min-w-[14%] flex items-center justify-center"
          >
            <TrophyFirst class="size-5 min-w-max text-gold" />
          </div>
          <div
            v-tooltip="'Quantidade de vezes que ficou em 2° lugar'"
            class="p-3 w-[14%] min-w-[14%] flex items-center justify-center"
          >
            <TrophySecond class="size-5 min-w-max text-silver" />
          </div>
          <div
            v-tooltip="'Quantidade de vezes que ficou em 3° lugar'"
            class="p-3 w-[14%] min-w-[14%] flex items-center justify-center"
          >
            <TrophyThird class="size-5 min-w-max text-bronze" />
          </div>
        </div>
        <div
          class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-2"
        >
          <div
            v-for="rank in ranking.slice(0, 50)"
            :key="rank.Position"
            :class="[
              'flex items-center w-full',
              rank.Position <= 3
                ? 'rounded-md ' +
                  (rank.Position === 1
                    ? 'bg-gold/30'
                    : rank.Position === 2
                      ? 'bg-silver/30'
                      : 'bg-bronze/30')
                : 'odd:bg-white/5 odd:rounded',
            ]"
          >
            <div
              :class="[
                'p-3 text-center w-[12%] min-w-[12%] truncate',
                rank.Position <= 3
                  ? 'flex items-center justify-center ' +
                    (rank.Position === 1
                      ? 'text-gold'
                      : rank.Position === 2
                        ? 'text-silver'
                        : 'text-bronze')
                  : '',
              ]"
            >
              <component
                :is="medal(rank.Position)"
                v-if="rank.Position <= 3"
                class="size-6"
              />
              <template v-else>{{ rank.Position }}</template>
            </div>
            <div class="p-3 text-center flex-1 truncate">{{ rank.Name }}</div>
            <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
              {{ rank.Positions[0] || 0 }}
            </div>
            <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
              {{ rank.Positions[1] || 0 }}
            </div>
            <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
              {{ rank.Positions[2] || 0 }}
            </div>
          </div>
        </div>
        <div
          v-if="myRank && myRank.Position > 50"
          :class="[
            'flex items-center rounded-md border text-center',
            theme.grayscale
              ? 'bg-white/5 border-white/15'
              : 'bg-main/15 border-main/50',
          ]"
        >
          <div class="p-3 text-center w-[12%] min-w-[12%] truncate">{{
            myRank.Position
          }}</div>
          <div class="p-3 text-center flex-1 truncate">{{ myRank.Name }}</div>
          <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
            {{ myRank.Positions[0] || 0 }}
          </div>
          <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
            {{ myRank.Positions[1] || 0 }}
          </div>
          <div class="p-3 text-center w-[14%] min-w-[14%] truncate">
            {{ myRank.Positions[2] || 0 }}
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
