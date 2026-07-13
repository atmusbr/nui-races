<script setup>
import { onMounted, ref } from "vue";

import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";

import fetchNui from "@utils/fetchNui";

import PageTitle from "@components/PageTitle.vue";
import Experience from "@components/Experience.vue";
import Dialog from "@components/Dialog.vue";
import Input from "@components/Input.vue";
import ProfileStatistics from "@components/ProfileStatistics.vue";

import User from "@icons/User.vue";
import Edit from "@icons/Edit.vue";

const settings = useSettingsStore();

const victories = ref(0);
const totalRaces = ref(0);

const name = ref("");
const lastname = ref("");
const avatar = ref("");

const input = ref(null);

const dialog = ref(false);
const saving = ref(false);

const avatarError = (event) => {
	event.target.src = "./images/user.svg";
};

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
		.finally(() => {
			open(false);
		});
}

onMounted(() => {
	fetchNui("Profile").then((data) => {
		if (
			data &&
			typeof data.Victories === "number" &&
			typeof data.TotalRaces === "number"
		) {
			victories.value = data.Victories;
			totalRaces.value = data.TotalRaces;
		}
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

		<div class="flex-1 flex flex-col w-full gap-4 overflow-hidden">
			<div
				class="flex items-center gap-5 w-full p-4 overflow-hidden rounded-md bg-white/[0.025] ring-1 ring-white/5"
			>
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
			</div>

			<div class="p-4 rounded-md bg-white/[0.025] ring-1 ring-white/5">
				<Experience />
			</div>

			<div class="flex-1 grid grid-cols-2 gap-4">
				<ProfileStatistics
					image="victory"
					title="Vitórias"
					:value="victories"
				/>

				<ProfileStatistics
					image="race"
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
					:disabled="saving"
					:max="settings.limits.profile.max"
				/>

				<Input
					v-model="lastname"
					label="Sobrenome"
					placeholder="Digite o sobrenome de corredor"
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
