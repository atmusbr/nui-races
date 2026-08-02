<script setup>
import { computed, onMounted, ref } from "vue";

import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";

import fetchNui from "@utils/fetchNui";
import useColors, { applyColor } from "@utils/useColors";

import Card from "@components/Card.vue";
import ColorPicker from "@components/ColorPicker/index.vue";
import Dialog from "@components/Dialog.vue";
import Dropdown from "@components/Dropdown.vue";
import Experience from "@components/Experience.vue";
import Input from "@components/Input.vue";
import PageTitle from "@components/PageTitle.vue";
import ProfileStatistics from "@components/ProfileStatistics.vue";

import Edit from "@icons/Edit.vue";
import Flag from "@icons/Flag.vue";
import Trophy from "@icons/Trophy.vue";
import User from "@icons/User.vue";

const settings = useSettingsStore();

const victories = ref(0);
const totalRaces = ref(0);

const name = ref("");
const lastname = ref("");
const avatar = ref("");

const input = ref(null);

const dialog = ref(false);
const saving = ref(false);

const ghost = ref(localStorage.getItem("races-ghost") !== "off");

function toggleGhost() {
	ghost.value = !ghost.value;
	localStorage.setItem("races-ghost", ghost.value ? "on" : "off");
	fetchNui("Ghost", { Enabled: ghost.value });
}

const color = ref(localStorage.getItem("races-color") || "#5865f2");
const colorRgb = computed(() => {
	const rgb = useColors.hexToRgb(color.value);
	return rgb ? [rgb.r, rgb.g, rgb.b] : [88, 101, 242];
});

const avatarError = (event) => {
	event.target.src = "./images/user.svg";
};

function saveColor(rgb) {
	const toHex = (value) =>
		Math.max(0, Math.min(255, Math.round(value)))
			.toString(16)
			.padStart(2, "0");
	const nextColor = `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;

	color.value = nextColor;
	localStorage.setItem("races-color", nextColor);
	applyColor("main", nextColor, {
		rgb: true,
		fromTo: true,
		hover: true,
		grayscaleCheck: true,
	});
}

function open(state) {
	if (state) {
		saving.value = false;

		name.value = settings.player.Name;
		lastname.value = settings.player.Lastname;
		avatar.value = settings.player.Avatar;

		setTimeout(() => {
			input.value?.focus?.();
		}, 100);
	}

	dialog.value = state;
}

async function save() {
	if (saving.value) {
		return;
	}

	const normalizedName = name.value.trim();
	const normalizedLastname = lastname.value.trim();
	const normalizedAvatar = avatar.value.trim();

	const badName =
		!normalizedName ||
		normalizedName.length < settings.limits.profile.min ||
		normalizedName.length > settings.limits.profile.max;

	const badLastname =
		!normalizedLastname ||
		normalizedLastname.length < settings.limits.profile.min ||
		normalizedLastname.length > settings.limits.profile.max;

	if (badName || badLastname) {
		return notify({
			type: "vermelho",
			title: "Erro",
			text: `O ${
				badName && badLastname
					? "nome e sobrenome devem"
					: badName
						? "nome deve"
						: "sobrenome deve"
			} estar entre ${settings.limits.profile.min} e ${
				settings.limits.profile.max
			} caracteres.`,
		});
	}

	if (
		normalizedName === settings.player.Name &&
		normalizedLastname === settings.player.Lastname &&
		normalizedAvatar === settings.player.Avatar
	) {
		return open(false);
	}

	saving.value = true;

	fetchNui("UpdateProfile", {
		Name: normalizedName,
		Lastname: normalizedLastname,
		Avatar: normalizedAvatar,
	})
		.then((ok) => {
			if (!ok) return;

			settings.player.Name = normalizedName;
			settings.player.Lastname = normalizedLastname;
			settings.player.Avatar = normalizedAvatar;
		})
		.finally(() => open(false));
}

onMounted(() => {
	fetchNui("Profile").then((data) => {
		if (
			!data ||
			!("Victories" in data) ||
			typeof data.Victories !== "number" ||
			!("TotalRaces" in data) ||
			typeof data.TotalRaces !== "number"
		) {
			return;
		}

		victories.value = data.Victories;
		totalRaces.value = data.TotalRaces;
	});
});
</script>

<template>
	<div>
		<PageTitle
			:icon="User"
			title="Meu perfil"
			description="Seu centro de estatísticas e conquistas. Acompanhe seu progresso, recordes pessoais, vitórias e desempenho nas corridas."
		/>

		<div class="flex flex-col flex-1 w-full gap-4 overflow-hidden">
			<div class="flex items-stretch gap-4">
				<Card class="flex items-center flex-1 w-full gap-5 p-4 overflow-hidden">
					<div class="relative overflow-hidden rounded-full size-16 min-w-16">
						<img
							:src="settings.player.Avatar"
							class="object-cover object-center size-full"
							@error="avatarError"
						/>
					</div>

					<div class="flex-1 overflow-hidden">
						<p class="text-xs text-white/50">
							Meu nome de corredor
						</p>

						<p class="text-xl font-semibold truncate">
							{{ settings.player.Name }}
							{{ settings.player.Lastname }}
						</p>
					</div>

					<button
						v-tooltip="'Editar'"
						class="flex items-center justify-center transition-colors rounded-md size-8 min-w-8 bg-white/15 hover:bg-white/30"
						@click="open(true)"
					>
						<Edit class="size-4" />
					</button>
				</Card>

				<Card class="flex flex-col gap-2 p-4">
					<p class="text-xs text-white/50">
						Fantasma no treino
					</p>

					<div class="flex items-center justify-center flex-1">
						<button
							v-tooltip="ghost ? 'Desativar' : 'Ativar'"
							:class="[
								'relative h-7 w-14 rounded-full ring-1 ring-white/20 transition-colors',
								ghost ? 'bg-main' : 'bg-white/10',
							]"
							@click="toggleGhost"
						>
							<span
								:class="[
									'absolute top-1 size-5 rounded-full bg-white transition-all',
									ghost ? 'left-8' : 'left-1',
								]"
							/>
						</button>
					</div>
				</Card>

				<Card class="flex flex-col gap-2 p-4">
					<p class="text-xs text-white/50">
						Cor do tablet
					</p>

					<Dropdown class="flex-1 w-full">
						<template #trigger>
							<button
								class="rounded-md size-full bg-white/5 ring-1 ring-white/20"
								:style="{ backgroundColor: color }"
							/>
						</template>

						<template #content>
							<div
								class="bg-default ring-1 ring-white/20 rounded-md p-2 flex flex-col gap-1 w-[280px] shadow-xl mt-1"
							>
								<ColorPicker :color="colorRgb" @save="saveColor" />
							</div>
						</template>
					</Dropdown>
				</Card>
			</div>

			<Card class="p-4">
				<Experience />
			</Card>

			<div class="grid flex-1 grid-cols-2 gap-4">
				<ProfileStatistics
					image="victory"
					:icon="Trophy"
					title="Vitórias"
					:value="victories"
				/>

				<ProfileStatistics
					image="race"
					:icon="Flag"
					title="Total de Corridas"
					:value="totalRaces"
				/>
			</div>
		</div>

		<Dialog
			:show="dialog"
			:icon="Edit"
			title="Editar Perfil"
			confirm-text="Confirmar"
			:loading="saving"
			@close="open(false)"
			@confirm="save"
		>
			<div class="space-y-4">
				<Input
					ref="input"
					v-model="name"
					label="Nome"
					placeholder="Digite o nome de corredor"
					maska="A"
					maska-tokens="A:[A-Za-z]:multiple"
					:disabled="saving"
					:max="settings.limits.profile.max"
				/>

				<Input
					v-model="lastname"
					label="Sobrenome"
					placeholder="Digite o sobrenome de corredor"
					maska="A"
					maska-tokens="A:[A-Za-z]:multiple"
					:disabled="saving"
					:max="settings.limits.profile.max"
				/>

				<Input
					v-model="avatar"
					label="Avatar"
					placeholder="Digite o URL do avatar"
					:disabled="saving"
				/>
			</div>
		</Dialog>
	</div>
</template>
