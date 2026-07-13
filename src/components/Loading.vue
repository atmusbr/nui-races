<script setup>
import Spinner from "@icons/Spinner.vue";

defineProps({
	text: {
		type: String,
		default: "Carregando",
	},
});
</script>

<template>
	<div
		class="flex flex-col items-center justify-center gap-4 size-full text-white/50"
	>
		<Spinner class="size-10" />

		<p>{{ text }}</p>
	</div>
</template>
