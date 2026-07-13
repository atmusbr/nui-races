<script setup>
import { ref } from "vue";

import { vMaska } from "maska/vue";

import { theme } from "@utils/theme";

const props = defineProps({
	label: String,
	modelValue: [String, Number],
	placeholder: String,
	type: {
		type: String,
		default: "text",
	},
	disabled: {
		type: Boolean,
		default: false,
	},
	number: {
		type: Boolean,
		default: false,
	},
	max: {
		type: [Number, String],
		default: 255,
	},
	uppercase: Boolean,
	maska: String,
	maskaTokens: String,
});

const emit = defineEmits([
	"update:modelValue",
]);

const inputRef = ref(null);

defineExpose({
	focus() {
		inputRef.value?.focus?.();
	},
});

function input(event) {
	let value = event.target.value;

	if (props.uppercase) {
		value = value.toUpperCase();
	}

	emit("update:modelValue", value);
}
</script>

<template>
	<div
		:class="[
			'relative transition rounded-md bg-white/[0.025] ring-1 ring-white/5',
			theme.grayscale
				? 'focus-within:ring-white'
				: 'focus-within:ring-main',
		]"
	>
		<label
			class="absolute top-3 left-5 text-xs pointer-events-none text-white/50"
		>
			{{ label }}
		</label>

		<input
			ref="inputRef"
			v-maska="maska || (number ? '0' : undefined)"
			:data-maska-tokens="maskaTokens || '0:\\d:multiple'"
			:type="type"
			:value="modelValue"
			:placeholder="placeholder"
			:disabled="disabled"
			:maxlength="max"
			class="w-full px-5 pt-7 pb-3 placeholder:text-white/50 bg-transparent"
			@input="input"
		/>
	</div>
</template>
