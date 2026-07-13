<script setup>
import { theme } from "@utils/theme";

import Plus from "@icons/Plus.vue";

defineProps({
	text: String,
	to: String,
	icon: {
		type: [Object, Function],
		default: Plus,
	},
});
</script>

<template>
	<component
		:is="to ? 'router-link' : 'button'"
		:to="to ? { name: to } : undefined"
		:class="[
			'flex items-center gap-2 px-3 py-1.5 text-sm tracking-widest transition-colors rounded-md whitespace-nowrap',
			theme.grayscale
				? 'bg-white text-from hover:bg-neutral-300'
				: 'bg-main text-mainText hover:bg-mainHover',
		]"
	>
		<component
			:is="icon"
			class="size-4 min-w-4"
		/>

		{{ text }}
	</component>
</template>
