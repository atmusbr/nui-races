<script setup>
import { formatNumber as format } from "@utils/formatNumber";
import Card from "@components/Card.vue";

defineProps({
	title: String,
	value: Number,
	image: String,
	icon: Object,
});
</script>

<template>
	<Card class="relative flex flex-col items-end justify-center gap-2 p-8 overflow-hidden">
		<div class="absolute top-0 left-0 size-full">
			<img
				:src="`./images/profile/${image}.png`"
				class="object-cover object-center size-full opacity-20"
			/>

			<div
				class="absolute top-0 left-0 rounded-md size-full ring-1 ring-white/5"
			/>
		</div>

		<div class="relative text-right">
			<div class="text-sm text-white/50">
				{{ title }}
			</div>

			<div
				:class="[
					'font-extrabold',
					value >= 100000
						? 'text-5xl'
						: 'text-6xl',
				]"
			>
				{{ format(value) }}
			</div>
		</div>
	</Card>
</template>
