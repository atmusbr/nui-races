<script setup>
import { computed, ref, watch } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";

import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";

import fetchNui from "@utils/fetchNui";

import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Input from "@components/Input.vue";
import MultiSelect from "@components/MultiSelect.vue";
import Button from "@components/Button.vue";

import Edit from "@icons/Edit.vue";
import Flag from "@icons/Flag.vue";
import Car from "@icons/Car.vue";
import Position from "@icons/Position.vue";

const VEHICLE_TYPE_OPTIONS = [
	{ Value: "Car", Label: "Carro" },
	{ Value: "Bike", Label: "Moto" },
	{ Value: "Boat", Label: "Barco" },
];

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const id = computed(() => {
	const raw = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id;
	return raw ? parseInt(raw, 10) : null;
});

const loadingDetail = ref(false);
const saving = ref(false);

function emptyDraft() {
	return {
		Id: null,
		Name: "",
		Time: "",
		Payment: "",
		Difficulty: "1",
		Laps: "",
		Image: "",
		VehicleTypes: [],
		Coords: [],
		Positions: [],
		Init: null,
	};
}

// O draft precisa viver na store (não em state local do componente): a página é
// desmontada enquanto o admin captura pontos no mundo (tablet escondido) e remonta
// depois — só a store sobrevive a esse ciclo. Só (re)inicializa se ainda não existe um
// draft pra este id (evita perder pontos já capturados ao remontar).
if (id.value) {
	if (!settings.routeDraft || settings.routeDraft.Id !== id.value) {
		settings.routeDraft = null;
		loadingDetail.value = true;

		fetchNui("RouteDetail", { Id: id.value })
			.then((detail) => {
				if (!detail) {
					notify({
						type: "vermelho",
						title: "Erro",
						text: "Não foi possível carregar essa rota.",
					});

					return router.push({ name: "RouteEditor" });
				}

				settings.routeDraft = {
					Id: id.value,
					Name: detail.Name,
					Time: String(detail.Time),
					Payment: String(detail.Payment),
					Difficulty: String(detail.Difficulty),
					Laps: detail.Laps ? String(detail.Laps) : "",
					Image: detail.Image || "",
					VehicleTypes: detail.VehicleTypes || [],
					Coords: detail.Coords || [],
					Positions: detail.Positions || [],
					Init: detail.Init || null,
				};
			})
			.finally(() => {
				loadingDetail.value = false;
			});
	}
} else if (!settings.routeDraft || settings.routeDraft.Id !== null) {
	settings.routeDraft = emptyDraft();
}

// Sai da página sem salvar (voltar, ou depois do salvar) descarta o rascunho, pra não
// vazar dados de uma edição pra próxima vez que o admin criar/editar outra rota.
onBeforeRouteLeave(() => {
	settings.routeDraft = null;
});

function startCapture(mode) {
	fetchNui("StartRouteCapture", {
		CaptureMode: mode,
		Draft: {
			Id: settings.routeDraft.Id,
			Coords: settings.routeDraft.Coords,
			Positions: settings.routeDraft.Positions,
			Init: settings.routeDraft.Init,
		},
	});

	settings.display = false;
}

watch(
	() => settings.routeCaptureResult,
	(data) => {
		if (!data || !settings.routeDraft) return;

		settings.routeDraft.Coords = data.Coords;
		settings.routeDraft.Positions = data.Positions;
		settings.routeDraft.Init = data.Init;

		settings.routeCaptureResult = null;
	},
	{ immediate: true }
);

function save() {
	if (saving.value || !settings.routeDraft) return;

	const draft = settings.routeDraft;

	const Payload = {
		Name: draft.Name.trim(),
		Time: parseInt(draft.Time, 10) || 0,
		Payment: parseInt(draft.Payment, 10) || 0,
		Difficulty: parseInt(draft.Difficulty, 10) || 1,
		Laps: draft.Laps ? parseInt(draft.Laps, 10) : null,
		Image: draft.Image.trim(),
		VehicleTypes: draft.VehicleTypes,
		Init: draft.Init,
		Positions: draft.Positions,
		Coords: draft.Coords,
	};

	saving.value = true;

	fetchNui("SaveRoute", { Id: draft.Id, Payload })
		.then((result) => {
			if (!result?.Ok) {
				return notify({
					type: "vermelho",
					title: "Erro",
					text: result?.Error || "Não foi possível salvar a rota.",
				});
			}

			notify({
				type: "verde",
				title: "Sucesso",
				text: draft.Id ? "Rota atualizada." : "Rota criada.",
			});

			router.push({ name: "RouteEditor" });
		})
		.finally(() => {
			saving.value = false;
		});
}
</script>

<template>
	<div>
		<Loading
			v-if="loadingDetail || !settings.routeDraft"
			text="Carregando rota..."
		/>

		<template v-else>
			<PageTitle
				:icon="Edit"
				:title="settings.routeDraft.Id ? 'Editar rota' : 'Nova rota'"
				description="Preencha os dados da rota e use os botões abaixo para capturar os pontos no mundo."
				back="RouteEditor"
			/>

			<div class="flex-1 space-y-6 overflow-y-auto scrollbar-hide">
				<div class="space-y-4">
					<Input
						v-model="settings.routeDraft.Name"
						label="Nome"
						placeholder="Nome da rota"
						:disabled="saving"
						:max="50"
					/>

					<div class="grid grid-cols-3 gap-4">
						<Input
							v-model="settings.routeDraft.Time"
							label="Tempo (segundos)"
							placeholder="240"
							number
							:disabled="saving"
							:max="5"
						/>

						<Input
							v-model="settings.routeDraft.Payment"
							label="Prêmio"
							placeholder="3600"
							number
							:disabled="saving"
							:max="7"
						/>

						<Input
							v-model="settings.routeDraft.Difficulty"
							label="Dificuldade (1-5)"
							placeholder="3"
							number
							:disabled="saving"
							:max="1"
						/>
					</div>

					<div class="grid grid-cols-2 gap-4">
						<Input
							v-model="settings.routeDraft.Laps"
							label="Voltas (vazio = ponto-a-ponto)"
							placeholder=""
							number
							:disabled="saving"
							:max="2"
						/>

						<Input
							v-model="settings.routeDraft.Image"
							label="Imagem (arquivo em web/images/routes/)"
							placeholder="minharota.webp"
							:disabled="saving"
							:max="100"
						/>
					</div>
				</div>

				<MultiSelect
					v-model="settings.routeDraft.VehicleTypes"
					label="Tipos de veículo permitidos"
					placeholder="Nenhum tipo selecionado"
					search-placeholder="Pesquisar..."
					:options="VEHICLE_TYPE_OPTIONS"
					:disabled="saving"
				/>

				<div class="grid grid-cols-3 gap-4">
					<button
						:disabled="saving"
						class="flex flex-col items-center gap-2 p-4 text-center transition-colors rounded-md bg-white/[0.025] ring-1 ring-white/5 hover:bg-white/10 disabled:opacity-50"
						@click="startCapture('Checkpoint')"
					>
						<Flag class="size-6" />
						<span class="text-sm font-medium">Checkpoints</span>
						<span class="text-xs text-white/50">{{ settings.routeDraft.Coords.length }} pontos</span>
					</button>

					<button
						:disabled="saving"
						class="flex flex-col items-center gap-2 p-4 text-center transition-colors rounded-md bg-white/[0.025] ring-1 ring-white/5 hover:bg-white/10 disabled:opacity-50"
						@click="startCapture('Grid')"
					>
						<Car class="size-6" />
						<span class="text-sm font-medium">Grid de largada</span>
						<span class="text-xs text-white/50">{{ settings.routeDraft.Positions.length }} vagas</span>
					</button>

					<button
						:disabled="saving"
						class="flex flex-col items-center gap-2 p-4 text-center transition-colors rounded-md bg-white/[0.025] ring-1 ring-white/5 hover:bg-white/10 disabled:opacity-50"
						@click="startCapture('Init')"
					>
						<Position class="size-6" />
						<span class="text-sm font-medium">Largada (Init)</span>
						<span class="text-xs text-white/50">{{ settings.routeDraft.Init ? "Definida" : "Não definida" }}</span>
					</button>
				</div>

				<Button
					label="Salvar"
					:disabled="saving"
					@click="save"
				/>
			</div>
		</template>
	</div>
</template>
