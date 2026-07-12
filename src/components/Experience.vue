<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import { formatNumber as format } from "@utils/formatNumber";

const settings = useSettingsStore();

const level = computed(() => Math.max(0, Object.values(settings.ranks).findLastIndex((rank) => settings.player.Points >= rank.Xp)) + 1);
const current = computed(() => Object.values(settings.ranks)[level.value - 1]);
const next = computed(() => Object.values(settings.ranks)[level.value] ?? Object.values(settings.ranks).at(-1));
const progress = computed(() => current.value?.Xp === next.value?.Xp ? 100 : Math.min(100, ((settings.player.Points - (current.value?.Xp ?? 0)) / ((next.value?.Xp ?? 0) - (current.value?.Xp ?? 0))) * 100));
</script>

<template>
  <div class="flex items-center gap-5 w-full overflow-hidden">
    <img
      :src="`./images/ranks/${level}.png`"
      class="size-16"
    />

    <div class="flex-1 space-y-1 overflow-hidden">
      <div class="flex items-end justify-between gap-3 text-lg">
        <p class="font-semibold">{{ current?.Name ?? 'Sem rank' }}</p>
        <p class="text-white/50 whitespace-nowrap truncate">
          {{ format(settings.player.Points) }} XP
        </p>
      </div>
      <div class="rounded w-full bg-white/5 overflow-hidden h-2">
        <div
          :class="[
            'h-full rounded',
            theme.grayscale
              ? 'bg-white'
              : 'bg-main'
          ]"
          :style="{ width: progress + '%' }"
        />
      </div>
    </div>
  </div>
</template>
