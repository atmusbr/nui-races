<script setup>
import { computed, watch } from "vue";
import { useRoute } from "vue-router";

import { useSettingsStore } from "@stores/settings";

import formatTime from "@utils/formatTime";

import Flag from "@icons/Flag.vue";
import Reset from "@icons/Reset.vue";

const route = useRoute();
const settings = useSettingsStore();

const routeName = computed(() => {
	return typeof route.name === "string" ? route.name : "";
});

const visible = computed(() => {
	const runners = settings.racing.runners;
	const position = settings.racing.position;
	const total = runners.length;

	if (total <= 5) {
		return runners.map((runner, index) => ({
			...runner,
			Position: index + 1,
		}));
	}

	let start = 0;
	let end = 4;

	if (position <= 3) {
		start = 0;
		end = 4;
	} else if (position > total - 3) {
		start = total - 5;
		end = total - 1;
	} else {
		start = position - 3;
		end = position + 1;
	}

	return runners.slice(start, end + 1).map((runner, index) => ({
		...runner,
		Position: start + index + 1,
	}));
});

const level = (points) => {
	return (
		Math.max(
			0,
			Object.values(settings.ranks).findLastIndex(
				(rank) => points >= rank.Xp
			)
		) + 1
	);
};

watch(
	() => settings.countdown.seconds,
	(seconds) => {
		if (settings.countdown.display && seconds <= 0) {
			setTimeout(() => {
				settings.countdown.display = false;
			}, 1000);
		}
	}
);
</script>

<template>
	<div class="flex items-center justify-center w-full h-full p-16">
		<Transition name="fade">
			<div
				v-if="settings.countdown.display"
				class="absolute top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-default"
			>
				<div
					:class="[
						'relative z-50 text-9xl',
						{
							'font-black': settings.countdown.seconds === 0,
							'font-bold': settings.countdown.seconds === 1,
							'font-medium': settings.countdown.seconds === 2,
							'font-extralight': settings.countdown.seconds >= 3,
						},
					]"
				>
					<template v-if="settings.countdown.seconds > 0">
						{{ settings.countdown.seconds }}
					</template>

					<template v-else>
						GO!
					</template>
				</div>

				<div
					class="absolute z-10 rounded-full w-[35rem] h-[35rem] bg-gradient-radial from-root/70 to-root/0 to-70%"
				/>

				<div
					class="absolute z-0 rounded-full w-[35rem] h-[35rem] -translate-x-32 -translate-y-32 bg-gradient-radial from-[#9D9D9D]/50 to-[#9D9D9D]/0 to-70%"
				/>

				<div
					class="absolute z-0 translate-x-20 translate-y-16 rounded-full w-96 h-96 bg-gradient-radial from-[#9D9D9D]/50 to-[#9D9D9D]/0 to-70%"
				/>
			</div>
		</Transition>

		<Transition name="fade-left">
			<div
				v-if="settings.display && routeName === 'Racing'"
				class="absolute top-12 left-12 z-10 flex flex-col gap-4"
			>
				<div class="flex items-center gap-4">
					<div
						v-if="settings.racing.stats.laps"
						class="flex items-center"
					>
						<p
							class="relative z-10 flex items-center italic font-black tracking-tighter drop-shadow-light text-6xl"
						>
							{{ settings.racing.stats.laps.Current }}/{{ settings.racing.stats.laps.Total }}
						</p>

						<div
							class="relative z-0 flex items-center gap-1 py-1 pl-5 pr-3 -ml-1 text-sm rounded-r-md -skew-x-12 bg-from/50"
						>
							<Reset class="size-4 min-w-4" />
							Voltas
						</div>
					</div>

					<div class="flex items-center">
						<p
							class="relative z-10 flex items-center italic font-black tracking-tighter drop-shadow-light text-6xl"
						>
							{{ settings.racing.stats.checkpoint.Current }}/{{ settings.racing.stats.checkpoint.Total }}
						</p>

						<div
							class="relative z-0 flex items-center gap-1 py-1 pl-5 pr-3 -ml-1 text-sm rounded-r-md -skew-x-12 bg-from/50"
						>
							<Flag class="size-4 min-w-4" />
							Checkpoints
						</div>
					</div>
				</div>

				<div class="relative flex flex-col items-stretch w-96 gap-2">
					<div
						class="flex items-center justify-between gap-4 px-4 py-2 text-sm font-semibold rounded-md bg-from/50"
					>
						<p>Tempo</p>
						<p>{{ formatTime(settings.racing.stats.time) }}</p>
					</div>

					<div
						class="flex items-center justify-between w-full gap-3 px-4 py-2 text-xs rounded-md bg-from/50"
					>
						<p>Pos.</p>
						<p>Melhor Tempo</p>
					</div>

					<div
						v-for="runner in visible"
						:key="runner.Position"
						:class="[
							'relative flex items-center gap-3 w-full px-4 py-2 overflow-hidden font-semibold rounded-md bg-from/50',
							{
								'opacity-50': runner.Position !== settings.racing.position,
							},
						]"
					>
						<div
							class="flex items-center flex-1 gap-3 overflow-hidden"
						>
							<div
								class="flex items-center justify-center min-w-[10%] max-w-[10%]"
							>
								{{ runner.Position }}
							</div>

							<div class="size-6 min-w-6">
								<img
									:src="`./images/ranks/${level(runner.Points)}.png`"
									class="object-contain object-center size-full"
								/>
							</div>

							<div class="flex-1 truncate">
								{{ runner.Name }}
							</div>
						</div>

						<div
							class="text-right min-w-[15%] max-w-[15%]"
						>
							{{
								runner.BestTime === 0
									? "--:--"
									: formatTime(runner.BestTime)
							}}
						</div>
					</div>
				</div>
			</div>
		</Transition>
	</div>
</template>
