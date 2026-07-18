<script setup>
import { onMounted, ref, watch } from "vue";

import Hue from "./Hue.vue";
import HexInput from "./Input.vue";
import Canvas from "./Canvas.vue";

const props = defineProps({
	color: {
		type: Array,
		required: true,
	},
});

const emit = defineEmits(["save"]);

const hex = ref(rgbToHex(...props.color));
const currentColor = ref("#000000");
const hue = ref(200);
const saturationBrightness = ref([100, 100]);

function normalizeHex(value) {
	let normalized = value;
	if (normalized[0] === "#") normalized = normalized.slice(1);
	if (normalized.length > 6) normalized = normalized.slice(0, 6);
	if (normalized.length === 3) {
		normalized = normalized.split("").map((char) => char + char).join("");
	}

	const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalized);
	return match
		? {
				r: parseInt(match[1], 16),
				g: parseInt(match[2], 16),
				b: parseInt(match[3], 16),
			}
		: null;
}

function rgbToHex(r, g, b) {
	return `#${((1 << 24) + (r << 16) + (g << 8) + b)
		.toString(16)
		.slice(1)
		.toUpperCase()}`;
}

function rgbToHsb(r, g, b) {
	r /= 255;
	g /= 255;
	b /= 255;

	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const delta = max - min;
	let h = 0;
	const s = max === 0 ? 0 : delta / max;

	if (max !== min) {
		switch (max) {
			case r:
				h = (g - b) / delta + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / delta + 2;
				break;
			default:
				h = (r - g) / delta + 4;
		}
		h /= 6;
	}

	return [h * 360, s * 100, max * 100];
}

function hsbToRgb(h, s, b) {
	s /= 100;
	b /= 100;

	const k = (n) => (n + h / 60) % 6;
	const channel = (n) => b * (1 - s * Math.max(0, Math.min(k(n), 4 - k(n), 1)));
	return [
		Math.round(255 * channel(5)),
		Math.round(255 * channel(3)),
		Math.round(255 * channel(1)),
	];
}

function setFromHex(value) {
	const rgb = normalizeHex(value);
	if (!rgb) return false;

	const [h, s, b] = rgbToHsb(rgb.r, rgb.g, rgb.b);
	hue.value = h ?? 0;
	saturationBrightness.value = [s ?? 0, b ?? 0];
	return true;
}

function changeHex() {
	if (!hex.value) hex.value = "#000000";
	if (setFromHex(hex.value)) return;

	const missing = 7 - hex.value.length;
	if (missing === 7) hex.value += "#";
	for (let index = 1; index <= missing; index++) hex.value += "0";
	setFromHex(hex.value);
}

watch([hue, saturationBrightness], () => {
	currentColor.value = rgbToHex(
		...hsbToRgb(
			hue.value,
			saturationBrightness.value[0],
			saturationBrightness.value[1],
		),
	);
	hex.value = currentColor.value;

	const rgb = normalizeHex(currentColor.value);
	if (rgb) emit("save", [rgb.r, rgb.g, rgb.b]);
}, { deep: true });

onMounted(() => {
	setFromHex(rgbToHex(...props.color));
});
</script>

<template>
	<div
		class="flex flex-col w-full gap-2"
		:style="{ '--hue': hue }"
	>
		<Canvas
			v-model="saturationBrightness"
			:color="currentColor"
		/>

		<Hue v-model="hue" :min="0" :max="360" />

		<HexInput v-model="hex" @change-color="changeHex" />
	</div>
</template>
