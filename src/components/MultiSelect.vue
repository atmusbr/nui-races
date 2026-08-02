<script setup>
import { computed, ref } from "vue";

import { theme } from "@utils/theme";

import Dropdown from "@components/Dropdown.vue";

import ArrowDown from "@icons/ArrowDown.vue";
import Close from "@icons/Close.vue";

const props = defineProps({
	label: {
		type: String,
		default: "",
	},
	options: {
		type: Array,
		default: () => [],
	},
	modelValue: {
		type: Array,
		default: () => [],
	},
	placeholder: {
		type: String,
		default: "Nenhum item selecionado",
	},
	searchPlaceholder: {
		type: String,
		default: "Pesquisar...",
	},
	disabled: {
		type: Boolean,
		default: false,
	},
});

const emit = defineEmits(["update:modelValue"]);

const query = ref("");

const selectedOptions = computed(() => {
	return props.options.filter((option) => props.modelValue.includes(option.Value));
});

const filtered = computed(() => {
	const term = query.value.trim().toLowerCase();
	if (!term) return props.options;

	return props.options.filter((option) => option.Label.toLowerCase().includes(term));
});

function isSelected(value) {
	return props.modelValue.includes(value);
}

function toggleOption(value) {
	if (props.disabled) return;

	emit(
		"update:modelValue",
		isSelected(value)
			? props.modelValue.filter((item) => item !== value)
			: [...props.modelValue, value]
	);
}

function removeOption(value) {
	if (props.disabled) return;

	emit("update:modelValue", props.modelValue.filter((item) => item !== value));
}

function onShowChange(isOpen) {
	if (!isOpen) query.value = "";
}
</script>

<template>
	<Dropdown
		:disabled="disabled"
		@update:show="onShowChange"
	>
		<template #trigger="{ isOpen }">
			<div
				:class="[
					'relative w-full pl-5 pt-7 pb-3 pr-10 rounded-md bg-white/[0.025] ring-1 transition',
					disabled ? 'cursor-not-allowed' : 'cursor-pointer',
					isOpen ? (theme.grayscale ? 'ring-white' : 'ring-main') : 'ring-white/5',
				]"
			>
				<label class="absolute top-3 left-5 text-xs pointer-events-none text-white/50">
					{{ label }}
				</label>

				<div class="flex flex-wrap items-center gap-1">
					<p
						v-if="!selectedOptions.length"
						class="text-white/50"
					>
						{{ placeholder }}
					</p>

					<div
						v-for="option in selectedOptions"
						:key="option.Value"
						class="flex items-center gap-0.5 py-0.5 pl-2 pr-1 rounded bg-white/[0.025] ring-1 ring-white/5"
					>
						<p>{{ option.Label }}</p>

						<Close
							class="p-1 transition-colors size-5 min-w-5 text-white/50 hover:text-white"
							@click.stop="removeOption(option.Value)"
						/>
					</div>
				</div>

				<ArrowDown class="absolute -translate-y-1/2 size-4 right-4 top-1/2 text-white/50" />
			</div>
		</template>

		<template #content>
			<div class="w-full p-2 mt-2 space-y-1 rounded-lg bg-from ring-1 ring-white/5">
				<input
					v-model="query"
					type="text"
					:placeholder="searchPlaceholder"
					class="w-full px-3 py-1.5 rounded bg-white/[0.025] ring-1 ring-white/5 placeholder:text-white/50"
				/>

				<div class="flex-1 overflow-y-auto scrollbar-hide space-y-0.5 max-h-48">
					<p
						v-if="!filtered.length"
						class="flex items-center justify-center h-16 text-center text-white/50"
					>
						Nada encontrado
					</p>

					<div
						v-for="option in filtered"
						:key="option.Value"
						:class="[
							'py-1.5 px-3 rounded cursor-pointer ring-1 transition truncate',
							isSelected(option.Value)
								? theme.grayscale ? 'bg-white text-from ring-white' : 'bg-main text-mainText ring-main'
								: 'text-white/50 ring-transparent hover:bg-white/10 hover:text-white',
						]"
						@click="toggleOption(option.Value)"
					>
						{{ option.Label }}
					</div>
				</div>
			</div>
		</template>
	</Dropdown>
</template>
