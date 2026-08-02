<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useElementSize, useVirtualList } from "@vueuse/core";

import { useSettingsStore } from "@stores/settings";

import fetchNui from "@utils/fetchNui";
import formatTime from "@utils/formatTime";
import { theme } from "@utils/theme";

import PageTitle from "@components/PageTitle.vue";

import Car from "@icons/Home.vue";
import Clock from "@icons/Clock.vue";
import Ranking from "@icons/Ranking.vue";
import Repeat from "@icons/Repeat.vue";
import Star from "@icons/Star.vue";
import Users from "@icons/Users.vue";
import Waypoints from "@icons/Waypoints.vue";

const VEHICLE_TYPE_LABELS = { Car: "Carro", Bike: "Moto", Boat: "Barco" };

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const modeId =
	(Array.isArray(route.params.mode)
		? route.params.mode[0]
		: route.params.mode) || "0";

const mode = computed(() => settings.modes[modeId]);

const rows = computed(() => {
	const result = [];

	for (let index = 0; index < settings.routes.length; index += 4) {
		result.push(
			settings.routes.slice(index, index + 4).map((item, offset) => ({
				data: item,
				index: index + offset,
			})),
		);
	}

	return result;
});

const rowHeight = ref(300);
const { list, containerProps, wrapperProps } = useVirtualList(rows, {
	itemHeight: () => rowHeight.value,
	overscan: 2,
});
const { width } = useElementSize(containerProps.ref);

watch(
	width,
	(value) => {
		if (!value) return;
		const cardWidth = (value - 48) / 4;
		rowHeight.value = cardWidth * (3 / 4) + 16;
	},
	{ immediate: true },
);

const loadedImages = reactive({});
const failedImages = reactive({});

function run(id) {
	fetchNui("Run", {
		Mode: modeId,
		Route: id,
	});
	settings.display = false;
}

onMounted(() => {
	if (!mode.value) router.push({ name: "Home" });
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
			v-bind="containerProps"
			class="flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide"
		>
			<div v-bind="wrapperProps">
				<div
					v-for="row in list"
					:key="`row-${row.index}`"
					class="grid grid-cols-4 gap-4 box-border pb-4"
					:style="{ height: `${rowHeight}px` }"
				>
					<div
						v-for="item in row.data"
						:key="`route-${item.index}`"
						:class="[
							'relative overflow-hidden w-full aspect-[4/3] ring-1 ring-white/5 rounded-lg transition flex flex-col',
							theme.grayscale
								? 'hover:bg-white/20 hover:ring-white'
								: 'hover:bg-main/20 hover:ring-main',
						]"
					>
						<div
							class="absolute top-0 left-0 w-full h-5/6 overflow-hidden [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2)0%,rgb(0_0_0/0.9)50%,rgb(0_0_0/0)100%)]"
						>
							<div
								v-if="!loadedImages[item.index] && !failedImages[item.index]"
								class="absolute inset-0 bg-white/10 animate-pulse"
							/>
							<div
								v-else-if="failedImages[item.index]"
								class="absolute inset-0 bg-white/10"
							/>
							<img
								v-show="loadedImages[item.index] && !failedImages[item.index]"
								:src="`images/routes/${item.data.Image}`"
								decoding="async"
								class="object-cover object-center w-full h-full"
								@load="loadedImages[item.index] = true"
								@error="failedImages[item.index] = true"
							/>
						</div>

						<div class="relative flex items-end justify-between h-full gap-2 pb-4 pl-4">
							<div>
								<h1 class="relative text-lg font-bold">{{ item.data.Name }}</h1>
								<div class="flex items-center gap-2 text-xs text-white/50">
									<div v-tooltip="'Checkpoints'" class="flex items-center gap-1">
										<Waypoints class="size-3" />
										<span>{{ item.data.Coords.length }}</span>
									</div>
									<div v-tooltip="'Corredores'" class="flex items-center gap-1">
										<Users class="size-3" />
										<span>{{ item.data.Positions.length }}</span>
									</div>
									<div v-if="item.data.Laps" v-tooltip="'Voltas'" class="flex items-center gap-1">
										<Repeat class="size-3" />
										<span>{{ item.data.Laps }}</span>
									</div>
								</div>
								<div class="flex items-center gap-1 mt-1.5" :class="{ invisible: !item.data.VehicleTypes?.length }">
									<span v-for="type in (item.data.VehicleTypes?.length ? item.data.VehicleTypes : ['_'])" :key="type" class="px-1.5 py-0.5 text-[0.65rem] font-medium rounded bg-white/10 text-white/75">{{ VEHICLE_TYPE_LABELS[type] || "-" }}</span>
								</div>
							</div>

							<div class="flex flex-col items-end gap-1">
								<div v-if="mode?.AgainstTime" class="flex items-center justify-end gap-1 pr-4">
									<Clock class="min-w-5 size-3.5" />
									<p class="text-xs font-medium text-right">{{ formatTime(item.data.Time) }}</p>
								</div>
								<button
									:class="[
										'py-1 pl-2 pr-4 text-sm transition-colors rounded-l-md bg-white/10 text-white/50',
										theme.grayscale ? 'hover:bg-white hover:text-from' : 'hover:bg-main hover:text-mainText',
									]"
									@click="run(item.data.Id)"
								>Selecionar</button>
							</div>
						</div>

						<div class="absolute top-2 left-2 flex items-center gap-1 p-1 rounded-md">
							<Star
								v-for="difficulty in item.data.Difficulty"
								:key="`star-${item.index}-${difficulty}`"
								class="text-amber-500 size-3"
							/>
						</div>

						<router-link
							v-tooltip="'Visualizar Recordes'"
							:to="{ name: 'Records', params: { mode: modeId, id: item.data.Id } }"
							:class="[
								'absolute top-2 right-2 flex items-center justify-center transition-colors rounded-md size-6 min-w-6 text-white/75',
								theme.grayscale ? 'hover:bg-white hover:text-from' : 'hover:bg-main hover:text-mainText',
							]"
						>
							<Ranking class="size-4" />
						</router-link>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>