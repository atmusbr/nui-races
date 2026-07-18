<script setup>
import { ref, watch } from "vue";
import { vMaska } from "maska/vue";

const props = defineProps({
	modelValue: {
		type: String,
		required: true,
	},
});

const emit = defineEmits(["update:modelValue", "changeColor"]);

const input = ref(null);
const value = ref(props.modelValue);

function normalize() {
	if (!value.value || value.value === "#") value.value = "#000000";

	let hex = value.value;
	if (hex[0] === "#") hex = hex.slice(1);
	if (hex.length > 6) hex = hex.slice(0, 6);
	if (hex.length === 3) hex = hex.split("").map((char) => char + char).join("");
	if (hex.length !== 6) hex += "0".repeat(6 - hex.length);

	value.value = `#${hex}`;
	emit("update:modelValue", value.value);
	emit("changeColor");
}

watch(
	() => props.modelValue,
	(next) => {
		if (document.activeElement !== input.value) value.value = next;
	},
);

watch(value, (next) => {
	if (document.activeElement === input.value) {
		emit("update:modelValue", next);
		emit("changeColor");
	}
});
</script>

<template>
	<fieldset class="relative h-10 text-xs border rounded border-white/30">
		<legend class="px-2 text-center pointer-events-none text-white/30">
			Hexadecimal
		</legend>

		<input
			ref="input"
			v-model="value"
			v-maska="'!#HHHHHH'"
			data-maska-tokens="H:[0-9a-fA-F]"
			type="text"
			class="absolute left-0 w-full h-7 pt-2 text-center text-white uppercase bg-transparent -top-2"
			@blur="normalize"
		/>
	</fieldset>
</template>
