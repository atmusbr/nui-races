<script setup>
import { theme } from "@utils/theme";

import Spinner from "@icons/Spinner.vue";

defineProps({
	label: {
		type: String,
		required: true,
	},
	disabled: {
		type: Boolean,
		default: false,
	},
});
</script>

<template>
	<button
		:disabled="disabled"
		:class="[
			'flex items-center justify-center w-full gap-2 p-3 text-sm font-medium transition-colors rounded-md',
			theme.grayscale
				? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/50 disabled:hover:bg-white/50'
				: 'bg-main text-mainText hover:bg-mainHover disabled:bg-main/50 disabled:hover:bg-main/50 disabled:text-mainText/50',
		]"
	>
		<Spinner
			v-if="disabled"
			class="size-4 min-w-4"
		/>

		<p>
			{{ label }}
		</p>
	</button>
</template>
