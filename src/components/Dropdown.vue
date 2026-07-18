<script setup>
import {
	inject,
	nextTick,
	onBeforeUnmount,
	onMounted,
	ref,
	useTemplateRef,
	watch,
} from "vue";
import { useElementBounding, useWindowSize } from "@vueuse/core";

const props = defineProps({
	disabled: {
		type: Boolean,
		default: false,
	},
});

const emit = defineEmits(["update:show"]);

const disabled = props.disabled;
const show = ref(false);
const selectRef = useTemplateRef("selectRef");
const dropdownRef = useTemplateRef("dropdownRef");
const position = ref({});
const dialogIgnore = inject("dialogIgnore", []);
const { width, height } = useWindowSize();
const { top, bottom, left, width: elementWidth } =
	useElementBounding(selectRef);

function updatePosition() {
	if (!selectRef.value) return;

	const rect = selectRef.value.getBoundingClientRect();
	position.value = {
		top: `${rect.bottom}px`,
		left: `${rect.left}px`,
		width: `${rect.width}px`,
	};
}

async function toggle(event) {
	if (disabled) return;

	if (event) {
		event.preventDefault();
		event.stopPropagation();
	}

	show.value = !show.value;
	emit("update:show", show.value);

	if (show.value) {
		await nextTick();
		updatePosition();
	}
}

async function open() {
	if (disabled) return;

	show.value = true;
	emit("update:show", true);
	await nextTick();
	updatePosition();
}

function close() {
	show.value = false;
	emit("update:show", false);
}

defineExpose({ open, close, toggle });

function onMouseDown(event) {
	if (
		event.target instanceof Node &&
		selectRef.value &&
		dropdownRef.value &&
		!selectRef.value.contains(event.target) &&
		!dropdownRef.value.contains(event.target)
	) {
		close();
	}
}

function onScroll(event) {
	if (
		event.target instanceof Node &&
		show.value &&
		(!dropdownRef.value || !dropdownRef.value.contains(event.target))
	) {
		close();
	}
}

onMounted(() => {
	document.addEventListener("mousedown", onMouseDown);
});

onBeforeUnmount(() => {
	document.removeEventListener("mousedown", onMouseDown);
	document.removeEventListener("scroll", onScroll, true);

	const element = dropdownRef.value;
	if (!element) return;

	const index = dialogIgnore.indexOf(element);
	if (index !== -1) dialogIgnore.splice(index, 1);
});

watch([width, height, top, bottom, left, elementWidth], () => {
	if (show.value) updatePosition();
});

watch(show, (isOpen) => {
	const element = dropdownRef.value;
	if (!element) return;

	if (isOpen) {
		dialogIgnore.push(element);
		updatePosition();
		setTimeout(() => {
			document.addEventListener("scroll", onScroll, true);
		}, 100);
	} else {
		const index = dialogIgnore.indexOf(element);
		if (index !== -1) dialogIgnore.splice(index, 1);
		document.removeEventListener("scroll", onScroll, true);
	}
});
</script>

<template>
	<div ref="selectRef" class="relative w-full">
		<div
			:class="['size-full', { 'cursor-pointer': !disabled }]"
			@click="toggle"
		>
			<slot
				name="trigger"
				:is-open="show"
				:open="open"
				:close="close"
				:toggle="toggle"
			/>
		</div>

		<Transition name="dropdown" mode="out-in">
			<Teleport v-if="show" to="body">
				<div
					ref="dropdownRef"
					:style="position"
					class="absolute z-[9999]"
				>
					<slot
						name="content"
						:is-open="show"
						:open="open"
						:close="close"
						:toggle="toggle"
					>
						<div class="p-2 border rounded bg-from border-white/5">
							Conteúdo do Dropdown
						</div>
					</slot>
				</div>
			</Teleport>
		</Transition>
	</div>
</template>
