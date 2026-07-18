<script setup>
import { onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({
	min: {
		type: Number,
		default: 0,
	},
	max: {
		type: Number,
		default: 100,
	},
	modelValue: Number,
});

const emit = defineEmits(["update:modelValue"]);

const scrubber = ref(null);
const dragging = ref(false);

function update(event) {
	if (!scrubber.value) return;

	const rect = scrubber.value.getBoundingClientRect();
	const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
	emit("update:modelValue", ratio * props.max);
}

function start(event) {
	dragging.value = true;
	update(event);
	window.addEventListener("pointermove", update);
	window.addEventListener("pointerup", stop);
}

function stop() {
	dragging.value = false;
	window.removeEventListener("pointermove", update);
	window.removeEventListener("pointerup", stop);
}

watch(() => props.modelValue, () => {});
onBeforeUnmount(stop);
</script>

<template>
	<div
		ref="scrubber"
		class="relative h-3 rounded cursor-pointer select-none"
		@pointerdown="start"
	>
		<div class="relative w-full h-full hue">
			<div
				class="absolute h-full w-1.5 border-[0.0625rem] shadow"
				:style="{
					left: `${(modelValue / max) * 100}%`,
					transform: 'translateX(-50%)',
					backgroundColor: `hsl(${modelValue}, 100%, 50%)`,
				}"
			/>
		</div>
	</div>
</template>

<style scoped>
.hue {
	background-image: linear-gradient(
		90deg,
		red,
		#ff9a00,
		#d0de21,
		#4fdc4a,
		#3fdad8,
		#2fc9e2,
		#1c7fee,
		#5f15f2,
		#ba0cf8,
		#fb07d9,
		red
	);
}
</style>
