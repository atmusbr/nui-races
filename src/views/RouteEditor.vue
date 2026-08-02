<script setup>
import { onMounted, ref } from "vue";

import { notify } from "@stores/notifications";

import fetchNui from "@utils/fetchNui";
import { formatNumber as format } from "@utils/formatNumber";

import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import ButtonNew from "@components/ButtonNew.vue";

import Edit from "@icons/Edit.vue";
import Trash from "@icons/Trash.vue";
import Reset from "@icons/Reset.vue";
import Star from "@icons/Star.vue";

const loading = ref(true);
const routes = ref([]);

function formatDuration(seconds) {
	const total = Math.max(0, Math.floor(seconds));
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const secs = total % 60;

	return [hours, minutes, secs].map((value) => String(value).padStart(2, "0")).join(":");
}

function load() {
	loading.value = true;

	fetchNui("AdminRoutes")
		.then((data) => {
			routes.value = Array.isArray(data) ? data : [];
		})
		.finally(() => {
			loading.value = false;
		});
}

function toggleActive(item) {
	const nextActive = !item.Active;

	fetchNui("ToggleRouteActive", { Id: item.id, Active: nextActive }).then((result) => {
		if (!result?.Ok) {
			return notify({
				type: "vermelho",
				title: "Erro",
				text: result?.Error || "Não foi possível alterar essa rota.",
			});
		}

		item.Active = nextActive ? 1 : 0;
	});
}

onMounted(() => {
	load();
});
</script>

<template>
	<div>
		<PageTitle
			:icon="Edit"
			title="Editor de Rotas"
			description="Crie, edite e remova circuitos de corrida diretamente in-game — sem precisar reiniciar o resource."
		>
			<template #append>
				<ButtonNew
					text="Nova rota"
					to="RouteEditorCreate"
				/>
			</template>
		</PageTitle>

		<Loading
			v-if="loading"
			text="Buscando rotas..."
		/>

		<template v-else>
			<Empty
				v-if="!routes.length"
				text="Nenhuma rota encontrada."
			/>

			<template v-else>
				<div class="flex items-center w-full text-white/50">
					<div class="flex-1 px-3 py-2 text-center">
						Nome
					</div>

					<div class="w-[14%] min-w-[14%] px-3 py-2 text-center">
						Tempo
					</div>

					<div class="w-[14%] min-w-[14%] px-3 py-2 text-center">
						Prêmio
					</div>

					<div class="w-[12%] min-w-[12%] px-3 py-2 text-center">
						Dificuldade
					</div>

					<div class="w-[17%] min-w-[17%] px-3 py-2 text-center">
						Ações
					</div>
				</div>

				<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
					<div
						v-for="item in routes"
						:key="item.id"
						:class="[
							'flex items-center w-full odd:bg-white/5 odd:rounded',
							{ 'opacity-50': !item.Active },
						]"
					>
						<div class="flex items-center flex-1 gap-2 px-3 py-2 truncate">
							<div
								v-tooltip="item.Active ? 'Ativa' : 'Oculta'"
								:class="[
									'size-2.5 min-w-2.5 rounded-full',
									item.Active ? 'bg-green-500' : 'bg-red-500',
								]"
							/>

							<span class="truncate">
								{{ item.Name }}
								<span
									v-if="item.Laps"
									class="text-xs text-white/50"
								>({{ item.Laps }} voltas)</span>
							</span>
						</div>

						<div class="w-[14%] min-w-[14%] px-3 py-2 text-center truncate">
							{{ formatDuration(item.Time) }}
						</div>

						<div class="w-[14%] min-w-[14%] px-3 py-2 text-center truncate">
							{{ format(item.Payment) }}
						</div>

						<div class="flex items-center justify-center w-[12%] min-w-[12%] gap-0.5 px-3 py-2">
							<Star
								v-for="star in 5"
								:key="star"
								:class="[
									'size-3.5',
									star <= item.Difficulty ? 'text-yellow-400' : 'text-white/15',
								]"
							/>
						</div>

						<div class="flex items-center justify-center w-[17%] min-w-[17%] gap-2 px-3 py-2">
							<router-link
								v-tooltip="'Editar'"
								:to="{ name: 'RouteEditorEdit', params: { id: item.id } }"
								class="flex items-center justify-center transition-colors rounded-md size-8 min-w-8 bg-green-500/20 text-green-500 hover:bg-green-500 hover:text-white"
							>
								<Edit class="size-4" />
							</router-link>

							<button
								v-if="item.Active"
								v-tooltip="'Ocultar'"
								class="flex items-center justify-center transition-colors rounded-md size-8 min-w-8 bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white"
								@click="toggleActive(item)"
							>
								<Trash class="size-4" />
							</button>

							<button
								v-else
								v-tooltip="'Reativar'"
								class="flex items-center justify-center transition-colors rounded-md size-8 min-w-8 bg-amber-500/20 text-amber-500 hover:bg-amber-500 hover:text-white"
								@click="toggleActive(item)"
							>
								<Reset class="size-4" />
							</button>
						</div>
					</div>
				</div>
			</template>
		</template>
	</div>
</template>
