<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";

import { useKeyboard } from "@composables/useKeyboard";
import { useNuiEvent } from "@composables/useNuiEvent";

import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";

import TabletLayout from "@components/TabletLayout.vue";
import Toasts from "@components/Toasts.vue";

import Racing from "@views/Racing.vue";
import Results from "@views/Results.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);

const routeName = computed(() => {
	return typeof route.name === "string" ? route.name : "";
});

useNuiEvent("Open", (data) => {
	router.push({
		name: "Home",
	});

	settings.player.Name = data.Name;
	settings.player.Lastname = data.Lastname;
	settings.player.Passport = data.Passport;
	settings.player.Tag = data.Tag || "";
	settings.player.Avatar = data.Avatar || "";
	settings.player.Points = data.Points;
	settings.player.Admin = data.Admin || false;

	settings.display = true;
});

useNuiEvent("SyncRoute", (data) => {
	const index = settings.routes.findIndex((item) => item.Id === data.Id);

	if (!data.Route) {
		if (index !== -1) settings.routes.splice(index, 1);
		return;
	}

	if (index !== -1) {
		settings.routes[index] = data.Route;
	} else {
		settings.routes.push(data.Route);
	}
});

useNuiEvent("RouteCaptured", (data) => {
	// Não navega: a rota (RouteEditorCreate/RouteEditorEdit) não muda durante a captura,
	// só o tablet fica escondido — navegar aqui sairia da página de formulário e ainda
	// dispararia o onBeforeRouteLeave que descarta o rascunho.
	settings.routeCaptureResult = data;
	settings.display = true;
});

useNuiEvent("StartCountdown", (seconds) => {
	settings.countdown.display = true;
	settings.countdown.seconds = seconds;
	settings.startCountdown();
});

useNuiEvent("StopCountdown", () => {
	settings.countdown.display = false;

	if (settings.countdown.interval) {
		clearInterval(settings.countdown.interval);
		settings.countdown.interval = null;
	}

	settings.countdown.seconds = 0;
});

useNuiEvent("Racing", (data) => {
	router.push({
		name: "Racing",
	});

	settings.racing.position = data.Position;
	settings.racing.runners = data.Runners;
	settings.racing.stats.time = data.Stats.Time / 1000;
	settings.racing.stats.checkpoint = data.Stats.Checkpoint;
	settings.racing.stats.laps = data.Stats.Laps;

	settings.display = true;
});

useNuiEvent("Results", (data) => {
	router.push({
		name: "Results",
	});

	settings.results = data;
	settings.display = true;
});

useNuiEvent("Notify", (data) => {
	notify({
		type: data.Type,
		title: data.Title,
		text: data.Message,
	});
});

useNuiEvent("UpdateTag", (tag) => {
	settings.player.Tag = tag || "";
});

useNuiEvent("Close", () => {
	settings.display = false;
});

useKeyboard("Escape", () => {
	if (
		settings.display &&
		!["Results", "Racing"].includes(routeName.value)
	) {
		settings.close();
	}
});

onMounted(() => {
	registerTheme({
		main: {
			rgb: true,
			fromTo: true,
			hover: true,
			grayscaleCheck: true,
			default: "#5865f2",
		},
		mainText: {
			rgb: true,
			default: "#ffffff",
		},
		shadow: {
			variable: "shadow",
			default: true,
		},
		vehicles: {
			variable: "vehicles",
			default: {},
		},
	});

	fetchNui("Ghost", {
		Enabled: localStorage.getItem("races-ghost") !== "off",
	});

	fetchNui("Config")
		.then((config) => {
			if (!config) return;

			settings.modes = config.Modes;
			settings.routes = config.Routes;
			settings.ranks = config.Ranks;
			settings.maxRanking = config.MaxRanking;

			settings.limits.crew.min = config.Crew.MinLengthName;
			settings.limits.crew.max = config.Crew.MaxLengthName;

			settings.limits.profile.min = config.Profile.MinLengthName;
			settings.limits.profile.max = config.Profile.MaxLengthName;

			loading.value = false;
		});
});
</script>

<template>
	<div
		:class="[
			'flex items-center justify-center transition-opacity size-full',
			{
				'opacity-0 pointer-events-none': loading,
			},
		]"
	>
		<Transition name="zoom">
			<TabletLayout
				v-if="
					settings.display &&
					routeName !== 'Results' &&
					routeName !== 'Racing'
				"
			/>
		</Transition>

		<Racing />
		<Results />
		<Toasts />
	</div>
</template>
