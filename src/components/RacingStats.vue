<script setup>
import { theme } from "@utils/theme";

defineProps({
  icon: { required: true },
  description: { required: true },
});
</script>

<template>
  <div class="relative flex items-center py-4 pl-4 pr-8 rounded-md bg-from/50 gap-2 w-32">
    <div
      :class="[
        'absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 size-9 min-w-9 min-h-9 rounded-md flex items-center justify-center',
        theme.grayscale
          ? 'bg-white text-from'
          : 'bg-main text-mainText',
      ]"
    >
      <component :is="icon" class="size-5 min-w-max" />
    </div>
    <div class="flex-1 flex items-center justify-center text-center">
      {{ description }}
    </div>
  </div>
</template>
