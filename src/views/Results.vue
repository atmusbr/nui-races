<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

import { useSettingsStore } from "@stores/settings";

import formatTime from "@utils/formatTime";
import { theme } from "@utils/theme";
import vehicleName from "@utils/vehicleName";

import Scribble from "@icons/Scribble.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const route = useRoute();
const settings = useSettingsStore();

const routeName = computed(() => {
	return typeof route.name === "string" ? route.name : "";
});

const medal = (index) => {
	return [TrophyFirst, TrophySecond, TrophyThird][index];
};

const medalClass = (index) => {
	if (index === 0) return "text-gold";
	if (index === 1) return "text-silver";
	if (index === 2) return "text-bronze";

	return "";
};

const rowClass = (index) => {
	if (index === 0) return "rounded-md bg-gold/30";
	if (index === 1) return "rounded-md bg-silver/30";
	if (index === 2) return "rounded-md bg-bronze/30";

	return "odd:bg-white/5 odd:rounded";
};
</script>

<template>
	<Transition name="fade">
		<div
			v-if="settings.display && routeName === 'Results' && theme.shadow"
			class="absolute top-0 left-0 z-0 pointer-events-none size-full bg-default-left"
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
				/>

				<Scribble
					:class="[
						'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
						theme.grayscale
							? 'text-white opacity-50'
							: 'text-main',
					]"
				/>

				<div
					:class="[
						'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
						theme.grayscale
							? 'bg-shadow-circle-grayscale'
							: 'bg-shadow-circle',
					]"
				/>
			</div>
		</div>
	</Transition>

	<Transition name="fade-left">
		<div
			v-if="settings.display && routeName === 'Results'"
			class="absolute top-1/2 left-10 z-50 flex flex-col w-[25rem] max-h-[80%] overflow-hidden -translate-y-1/2"
		>
			<h1 class="text-4xl font-extrabold">
				RESULTADOS
			</h1>

			<div class="flex items-center w-full text-white/50">
				<div class="w-[9%] min-w-[9%] px-3 py-2 text-center">
					#
				</div>

				<div class="flex-1 px-3 py-2 text-center">
					Nome
				</div>

				<div class="w-[30%] min-w-[30%] px-3 py-2 text-center">
					Veículo
				</div>

				<div class="w-[20%] min-w-[20%] px-3 py-2 text-center">
					Tempo
				</div>
			</div>

			<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
				<div
					v-for="(result, index) in settings.results"
					:key="index"
					:class="[
						'flex items-center w-full',
						rowClass(index),
					]"
				>
					<div
						:class="[
							'w-[9%] min-w-[9%] text-center truncate',
							index < 3
								? `flex items-center justify-center ${medalClass(index)}`
								: '',
						]"
					>
						<component
							v-if="index < 3"
							:is="medal(index)"
							class="size-6"
						/>

						<template v-else>
							{{ index + 1 }}
						</template>
					</div>

					<div class="flex-1 px-3 py-2 text-center truncate">
						{{ result.Name }}
					</div>

					<div
						class="w-[30%] min-w-[30%] px-3 py-2 text-center truncate"
					>
						{{ vehicleName(result.Vehicle) }}
					</div>

					<div
						class="w-[20%] min-w-[20%] px-3 py-2 text-center truncate"
					>
						{{ formatTime(result.Time) }}
					</div>
				</div>
			</div>
		</div>
	</Transition>
</template>
