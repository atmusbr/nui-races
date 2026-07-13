<script setup>
import { computed } from "vue";

import { useSettingsStore } from "@stores/settings";

import { formatNumber as format } from "@utils/formatNumber";
import { theme } from "@utils/theme";

const settings = useSettingsStore();

const ranks = computed(() => Object.values(settings.ranks));

const level = computed(() => {
	return (
		Math.max(
			0,
			ranks.value.findLastIndex(
				(rank) => settings.player.Points >= rank.Xp,
			),
		) + 1
	);
});

const current = computed(() => {
	return ranks.value[level.value - 1];
});

const next = computed(() => {
	return ranks.value[level.value] ?? ranks.value.at(-1);
});

const progress = computed(() => {
	const currentXp = current.value?.Xp ?? 0;
	const nextXp = next.value?.Xp ?? 0;

	if (currentXp === nextXp) {
		return 100;
	}

	return Math.min(
		100,
		((settings.player.Points - currentXp) / (nextXp - currentXp)) * 100,
	);
});
</script>

<template>
	<div class="flex items-center w-full gap-5 overflow-hidden">
		<img
			:src="`./images/ranks/${level}.png`"
			class="size-16"
		/>

		<div class="flex-1 space-y-1 overflow-hidden">
			<div class="flex items-end justify-between gap-3 text-lg">
				<p class="font-semibold">
					{{ current?.Name ?? "Sem rank" }}
				</p>

				<p class="truncate whitespace-nowrap text-white/50">
					{{ format(settings.player.Points) }} XP
				</p>
			</div>

			<div class="w-full h-2 overflow-hidden rounded bg-white/5">
				<div
					:class="[
						'h-full rounded',
						theme.grayscale
							? 'bg-white'
							: 'bg-main',
					]"
					:style="{
						width: `${progress}%`,
					}"
				/>
			</div>
		</div>
	</div>
</template>
