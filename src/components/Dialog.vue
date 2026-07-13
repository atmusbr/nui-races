<script setup>
import { provide, ref } from "vue";

import { onClickOutside } from "@vueuse/core";

import { theme } from "@utils/theme";

import Close from "@icons/Close.vue";
import Spinner from "@icons/Spinner.vue";

const props = defineProps({
	show: {
		type: Boolean,
		default: false,
	},
	confirmText: {
		type: String,
		default: "Ok",
	},
	title: {
		type: String,
		default: "Título",
	},
	icon: {
		type: [Object, Function],
		required: true,
	},
	loading: {
		type: Boolean,
		default: false,
	},
});

const emit = defineEmits([
	"close",
	"confirm",
]);

const target = ref(null);

const ignore = [];

provide("dialogIgnore", ignore);

const close = () => {
	if (!props.loading) {
		emit("close");
	}
};

const confirm = () => {
	if (!props.loading) {
		emit("confirm");
	}
};

onClickOutside(target, close, {
	ignore,
});
</script>

<template>
	<Teleport to="body">
		<Transition
			name="fade"
			appear
		>
			<div
				v-if="show"
				class="fixed top-0 left-0 z-[9994] flex items-center justify-center w-full h-full bg-default bg-opacity-80"
			/>
		</Transition>

		<Transition
			name="zoom"
			appear
		>
			<div
				v-if="show"
				class="fixed top-0 left-0 z-[9995] flex items-center justify-center w-full h-full p-8"
			>
				<div
					ref="target"
					class="flex flex-col shadow-sm rounded-2xl backdrop-blur-sm w-[35rem] bg-from/80 p-7"
				>
					<div
						class="flex items-center justify-between p-5 px-7 mb-8 overflow-hidden rounded-lg bg-white/[0.025] ring-1 ring-white/5"
					>
						<div class="flex items-center gap-4">
							<component
								:is="icon"
								:class="[
									'size-5 min-w-max',
									theme.grayscale
										? 'text-white/50'
										: 'text-main',
								]"
							/>

							<p class="text-lg font-extrabold">
								{{ title }}
							</p>
						</div>

						<Close
							class="transition-colors cursor-pointer size-4 min-w-max text-white/20 hover:text-white/50"
							@click="close"
						/>
					</div>

					<slot />

					<div class="flex flex-col items-center w-full mt-8 text-center">
						<button
							:disabled="loading"
							:class="[
								'flex items-center gap-2 px-16 py-3 transition-colors rounded-lg',
								theme.grayscale
									? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/50 disabled:hover:bg-white/50'
									: 'bg-main text-mainText hover:bg-mainHover disabled:bg-main/50 disabled:hover:bg-main/50 disabled:text-mainText/50',
							]"
							@click="confirm"
						>
							<Spinner
								v-if="loading"
								class="size-5 min-w-5"
							/>

							<p>
								{{ confirmText }}
							</p>
						</button>
					</div>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>
