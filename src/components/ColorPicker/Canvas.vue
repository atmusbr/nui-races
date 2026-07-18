<script setup>
import { onBeforeUnmount, ref } from "vue";

const props = defineProps({
	color: {
		type: String,
		default: "#FFFFFF",
	},
	min: {
		type: Number,
		default: 0,
	},
	max: {
		type: Number,
		default: 100,
	},
	modelValue: Array,
});

const emit = defineEmits(["update:modelValue"]);

const scrubber = ref(null);

function update(event) {
	if (!scrubber.value) return;

	const rect = scrubber.value.getBoundingClientRect();
	const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
	const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
	emit("update:modelValue", [x * props.max, (1 - y) * props.max]);
}

function start(event) {
	update(event);
	window.addEventListener("pointermove", update);
	window.addEventListener("pointerup", stop);
}

function stop() {
	window.removeEventListener("pointermove", update);
	window.removeEventListener("pointerup", stop);
}

onBeforeUnmount(stop);
</script>

<template>
	<div
		ref="scrubber"
		class="relative rounded cursor-pointer select-none"
		@pointerdown="start"
	>
		<div class="relative w-full aspect-video canvas">
			<div
				class="absolute h-4 w-4 rounded-full border-[0.0625rem] border-white z-10 shadow"
				:style="{
					top: `${-1 * (((modelValue?.[1] ?? 0) / max) * 100 - 100)}%`,
					left: `${((modelValue?.[0] ?? 0) / max) * 100}%`,
					transform: 'translate(-50%, -50%)',
					backgroundColor: color,
				}"
			/>
		</div>
	</div>
</template>

<style scoped>
.canvas {
	position: relative;
	background-color: hsl(var(--hue) 100% 50%);
}

.canvas::before {
	content: "";
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background-image: linear-gradient(to right, #fff, #fff0);
}

.canvas::after {
	content: "";
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background-image: linear-gradient(to top, #000, #0000);
}
</style>
