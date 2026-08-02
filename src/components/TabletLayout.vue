<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

import { useSettingsStore } from "@stores/settings";

import { theme } from "@utils/theme";

import MenuLink from "@components/MenuLink.vue";

import Home from "@icons/Home.vue";
import Ranking from "@icons/Ranking.vue";
import Bag from "@icons/Car.vue";
import Logout from "@icons/Logout.vue";
import Controller from "@icons/Controller.vue";
import User from "@icons/User.vue";
import Edit from "@icons/Edit.vue";

const route = useRoute();
const settings = useSettingsStore();

const routeName = computed(() => {
	return typeof route.name === "string"
		? route.name
		: "";
});

const overflowHidden = computed(() => {
	return [
		"Ranking",
		"Market",
		"RouteEditor",
		"RouteEditorCreate",
		"RouteEditorEdit",
	].includes(routeName.value);
});

const rank = computed(() => {
	return (Math.max(0,Object.values(settings.ranks).findLastIndex((rank) => settings.player.Points >= rank.Xp)) + 1);
});

const onAvatarError = (event) => {
	event.target.src = "./images/user.svg";
};
</script>

<template>
	<div
		class="absolute z-[50] top-1/2 left-1/2 w-[80rem] h-[52rem] -translate-x-1/2 -translate-y-1/2"
	>
		<div
			:class="[
				'rounded-[2.25rem] bg-neutral-950 size-full p-7',
				theme.grayscale
					? 'shadow-tablet-grayscale'
					: 'shadow-tablet',
			]"
		>
			<div
				class="relative flex flex-col overflow-hidden bg-from ring-2 ring-white/5 rounded-xl size-full"
			>
				<div
					class="absolute top-0 left-0 z-0 pointer-events-none size-full opacity-50"
				>
					<div
						:class="[
							'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
							theme.grayscale
								? 'bg-shadow-circle-grayscale'
								: 'bg-shadow-circle',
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

					<div
						:class="[
							'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
							theme.grayscale
								? 'bg-shadow-circle-grayscale'
								: 'bg-shadow-circle',
						]"
					/>

					<div
						:class="[
							'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
							theme.grayscale
								? 'bg-shadow-circle-grayscale'
								: 'bg-shadow-circle',
						]"
					/>
				</div>

				<div
					:class="[
						'flex-1 relative',
						{
							'overflow-hidden': overflowHidden,
						},
					]"
				>
					<router-view #default="{ Component }">
						<Transition name="fade">
							<component
								:is="Component"
								class="absolute top-0 left-0 flex flex-col items-stretch w-full h-full gap-6 p-10"
							/>
						</Transition>
					</router-view>
				</div>

				<div
					:class="[
						'h-20 min-h-20 max-h-20 flex items-center justify-between gap-4 px-8 border-t',
						theme.grayscale
							? 'border-white/50'
							: 'border-main/50',
					]"
				>
					<div class="flex items-center gap-4 py-3 overflow-hidden">
						<div class="relative size-12 min-w-12">
							<img
								:src="settings.player.Avatar ?? './images/user.svg'"
								class="object-cover object-center w-full h-full rounded-full"
								@error="onAvatarError"
							/>

							<img
								:src="`./images/ranks/${rank}.png`"
								class="absolute object-contain size-5 -bottom-1 -right-1"
							/>
						</div>

						<div class="flex flex-col overflow-hidden">
							<p class="text-sm text-white/50">
								Olá, seja bem-vindo(a)
							</p>

							<p class="font-semibold truncate">
								{{ settings.player.Tag ? `[${settings.player.Tag}] ` : "" }}
								{{ settings.player.Name }}
								{{ settings.player.Lastname }}
							</p>
						</div>
					</div>

					<div class="flex items-center gap-1">
						<MenuLink :icon="Home" title="Página inicial" name="Home" />
						<MenuLink :icon="Ranking" title="Ranking geral" name="Ranking" />
						<MenuLink :icon="Bag" title="Aluguel de veículos" name="Market" />
						<MenuLink :icon="Controller" title="Grupo de corrida" name="Crew" />
						<MenuLink :icon="User" title="Meu perfil" name="Profile" />
						<MenuLink v-if="settings.player.Admin" :icon="Edit" title="Editor de rotas" name="RouteEditor" />
						<MenuLink as="button" :icon="Logout" title="Sair" :onClick="settings.close" />
					</div>
				</div>
			</div>
		</div>

		<div class="before:absolute before: before:top-1/2 before:left-4 before:size-1.5 before:-ml-[0.1875rem] before:rounded-full before:bg-sensors before:shadow-sensors2 after:absolute after:top-1/2 after:left-3 after:-mt-10 after:size-2.5 after:rounded-full after:bg-white/5 after:shadow-sensors" />
		<div class="before:absolute before:top-12 before:-left-0.5 before:w-0.5 before:h-8 before:bg-black/50 after:absolute after:-top-0.5 after:left-16 after:w-9 after:h-0.5 after:bg-black/50 after:shadow-btn" />
	</div>
</template>
