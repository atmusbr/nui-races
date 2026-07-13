<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

import vTooltip from "@directives/tooltip";

import { theme } from "@utils/theme";

const props = defineProps({
	as: {
		type: String,
		default: "a",
	},
	name: {
		type: String,
		default: undefined,
	},
	title: {
		type: String,
		required: true,
	},
	icon: {
		type: [Object, Function],
		required: true,
	},
	onClick: {
		type: Function,
		default: undefined,
	},
});

const route = useRoute();

const classes = computed(() => {
	if (props.as === "button") {
		return "p-2 transition-colors text-white/50 hover:text-white";
	}

	if (
		route.name === props.name ||
		route.meta?.route === props.name
	) {
		return theme.grayscale
			? "p-2 transition-colors drop-shadow-white text-white"
			: "p-2 transition-colors drop-shadow-menu text-main";
	}

	return "p-2 transition-colors text-white/50 hover:text-white";
});
</script>

<template>
	<component
		:is="as === 'button' ? 'button' : 'router-link'"
		v-tooltip="title"
		:to="as === 'a' ? { name } : undefined"
		:class="classes"
		@click="onClick"
	>
		<component
			:is="icon"
			class="size-5 min-w-max"
		/>
	</component>
</template>
