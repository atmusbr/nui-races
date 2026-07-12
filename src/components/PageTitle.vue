<script setup>
import { theme } from "@utils/theme";
import ArrowLeft from "@icons/ArrowLeft.vue";

defineProps({
  title: { type: String, required: true },
  description: { type: [String, null], required: false, default: null },
  icon: { type: [String, Object, Function], required: true },
  back: { type: [String, null], default: null },
  params: { type: Object, default: () => ({}) },
});
</script>

<template>
  <div class="flex items-center justify-between gap-2 mb-4">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-4">
        <img
          v-if="typeof icon === 'string'"
          :src="icon"
          class="size-6 min-w-6 min-h-6 object-contain object-center"
        />
        <component
          v-else
          :is="icon"
          :class="[
            'size-6 min-w-6 min-h-6',
            theme.grayscale
              ? 'text-white/30'
              : 'text-main'
          ]"
        />
        <h1 class="text-xl font-semibold">{{ title }}</h1>
      </div>
      <p class="text-white/50" v-html="description"></p>
    </div>

    <slot v-if="!back" name="append" />

    <router-link
      v-if="back"
      :to="{ name: back, params }"
      class="text-sm rounded-md bg-white/[0.025] ring-1 ring-white/5 text-white/50 py-1 px-2 transition-colors hover:bg-white/5 hover:text-white/75 flex items-center justify-center gap-2"
    >
      <ArrowLeft class="size-4 min-w-4 min-h-4" />
      <p>Voltar</p>
    </router-link>
  </div>
</template>
