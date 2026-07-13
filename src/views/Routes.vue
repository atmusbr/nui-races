<script setup>
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useSettingsStore } from "@stores/settings";

import fetchNui from "@utils/fetchNui";
import formatTime from "@utils/formatTime";
import { theme } from "@utils/theme";

import PageTitle from "@components/PageTitle.vue";

import Car from "@icons/Home.vue";
import Clock from "@icons/Clock.vue";
import Ranking from "@icons/Ranking.vue";
import Star from "@icons/Star.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const mode = computed(() => {
	return settings.modes[
		Array.isArray(route.params.mode)
			? route.params.mode[0]
			: route.params.mode
	];
});

function run(index) {
	fetchNui("Run", {
		Mode: route.params.mode,
		Route: index + 1,
	});

	settings.display = false;
}

onMounted(() => {
	if (!mode.value) {
		router.push({
			name: "Home",
		});
	}
});
</script>

<template>
	<div>
		<PageTitle
			:icon="Car"
			title="Corridas"
			description="Selecione o circuito de corrida abaixo para iniciar a corrida e competir contra outros corredores."
			back="Home"
		/>

		<div
			class="grid flex-1 grid-cols-4 gap-4 overflow-y-auto auto-rows-min scrollbar-hide"
		>
			<div
				v-for="(item, index) in settings.routes"
				:key="`route-${index}`"
				:class="[
					'relative flex flex-col w-full overflow-hidden transition rounded-lg aspect-[4/3] ring-1 ring-white/5',
					theme.grayscale
						? 'hover:bg-white/20 hover:ring-white'
						: 'hover:bg-main/20 hover:ring-main',
				]"
			>
				<div class="absolute top-0 left-0 w-full h-5/6">
					<img
						:src="`images/routes/${item.Image}`"
						class="object-cover object-center w-full h-full [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2)_0%,rgb(0_0_0/0.9)_50%,rgb(0_0_0/0)_100%)]"
					/>
				</div>

				<div
					class="relative flex items-end justify-between h-full gap-2 pb-4 pl-4"
				>
					<div>
						<h1 class="text-lg font-bold">
							{{ item.Name }}
						</h1>

						<p class="text-xs text-white/50">
							{{ item.Coords.length }} checkpoints
						</p>

						<p class="text-xs text-white/50">
							{{ item.Positions.length }} corredores
						</p>
					</div>

					<div class="flex flex-col items-end gap-1">
						<div
							v-if="mode?.AgainstTime"
							class="flex items-center justify-end gap-1 pr-4"
						>
							<Clock class="min-w-5 size-3.5" />

							<p class="text-xs font-medium text-right">
								{{ formatTime(item.Time) }}
							</p>
						</div>

						<button
							:class="[
								'py-1 pl-2 pr-4 text-sm transition-colors rounded-l-md bg-white/10 text-white/50',
								theme.grayscale
									? 'hover:bg-white hover:text-from'
									: 'hover:bg-main hover:text-mainText',
							]"
							@click="run(index)"
						>
							Selecionar
						</button>
					</div>
				</div>

				<div
					class="absolute top-2 left-2 flex items-center gap-1 p-1 rounded-md"
				>
					<Star
						v-for="difficulty in item.Difficulty"
						:key="`star-${index}-${difficulty}`"
						class="text-amber-500 size-3"
					/>
				</div>

				<router-link
					v-tooltip="'Visualizar Recordes'"
					:to="{
						name: 'Records',
						params: {
							mode: route.params.mode,
							id: index,
						},
					}"
					:class="[
						'absolute top-2 right-2 flex items-center justify-center transition-colors rounded-md size-6 min-w-6 text-white/75',
						theme.grayscale
							? 'hover:bg-white hover:text-from'
							: 'hover:bg-main hover:text-mainText',
					]"
				>
					<Ranking class="size-4" />
				</router-link>
			</div>
		</div>
	</div>
</template>
