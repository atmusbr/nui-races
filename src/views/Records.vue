<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";

import { useSettingsStore } from "@stores/settings";

import fetchNui from "@utils/fetchNui";
import formatTime from "@utils/formatTime";
import { theme } from "@utils/theme";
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

const routeId = parseInt(
	(Array.isArray(route.params.id)
		? route.params.id[0]
		: route.params.id) || "0"
);

const mode =
	(Array.isArray(route.params.mode)
		? route.params.mode[0]
		: route.params.mode) || "0";

const loading = ref(true);
const current = ref(null);
const runners = ref([]);

const circuit = computed(() => {
	return settings.routes.find((item) => item.Id === routeId);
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
	if (index === 0) return "bg-gold/30";
	if (index === 1) return "bg-silver/30";
	if (index === 2) return "bg-bronze/30";

	return "odd:bg-white/5 bg-from/50";
};

const avatarError = (event) => {
	event.target.src = "./images/user.svg";
};

onMounted(() => {
	fetchNui("Ranking", {
		Mode: mode,
		Route: routeId,
	})
		.then((data) => {
			if (!data) return;

			current.value = data.Current || null;
			runners.value = data.Runners;
		})
		.finally(() => {
			loading.value = false;
		});
});
</script>

<template>
	<div>
		<img
			v-if="circuit"
			:src="`images/routes/${circuit.Image}`"
			class="absolute top-0 left-0 object-cover object-center pointer-events-none size-full [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2),rgb(0_0_0/0))]"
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
			class="relative flex flex-col flex-1 w-full gap-9 overflow-hidden"
		>
			<div class="flex flex-col flex-1 gap-4 overflow-hidden">
				<Loading
					v-if="loading"
					text="Buscando lista de corredores..."
				/>

				<Empty
					v-else-if="runners.length === 0"
					text="Nenhum corredor correu nesta rota ainda."
				/>

				<template v-else>
					<div class="flex items-center w-full text-white/50">
						<div class="w-[12%] min-w-[12%] px-3 py-2 text-center">
							Posição
						</div>

						<div class="flex-1 px-3 py-2 text-center">
							Nome
						</div>

						<div class="w-[25%] min-w-[25%] px-3 py-2 text-center">
							Veículo
						</div>

						<div class="w-[20%] min-w-[20%] px-3 py-2 text-center">
							Tempo
						</div>
					</div>

					<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
						<div
							v-for="(runner, index) in runners.slice(0, settings.maxRanking)"
							:key="index"
							:class="[
								'flex items-center w-full rounded-md',
								rowClass(index),
							]"
						>
							<div
								:class="[
									'py-2 px-3 text-center w-[12%] min-w-[12%] truncate',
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

							<div
								class="flex items-center justify-center flex-1 gap-2 px-3 py-2 overflow-hidden text-center"
							>
								<div class="size-8 min-w-8">
									<img
										:src="runner.Avatar"
										class="object-cover object-center rounded-full size-full"
										@error="avatarError"
									/>
								</div>

								<span class="truncate">
									{{ runner.Tag ? `[${runner.Tag}] ` : "" }}{{ runner.Name }}
								</span>
							</div>

							<div
								class="w-[25%] min-w-[25%] px-3 py-2 text-center truncate"
							>
								{{ vehicleName(runner.Vehicle) }}
							</div>

							<div
								class="w-[20%] min-w-[20%] px-3 py-2 text-center truncate"
							>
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
						<div class="w-[12%] min-w-[12%] px-3 py-2">
							{{ current.Position }}
						</div>

						<div
							class="flex items-center justify-center flex-1 gap-2 px-3 py-2 overflow-hidden text-center"
						>
							<div class="size-8 min-w-8">
								<img
									:src="current.Avatar"
									class="object-cover object-center rounded-full size-full"
									@error="avatarError"
								/>
							</div>

							<span class="truncate">
								{{ current.Tag ? `[${current.Tag}] ` : "" }}{{ current.Name }}
							</span>
						</div>

						<div
							class="w-[25%] min-w-[25%] px-3 py-2 text-center truncate"
						>
							{{ vehicleName(current.Vehicle) }}
						</div>

						<div
							class="w-[20%] min-w-[20%] px-3 py-2 text-center truncate"
						>
							{{ formatTime(current.Time) }}
						</div>
					</div>
				</template>
			</div>
		</div>
	</div>
</template>
