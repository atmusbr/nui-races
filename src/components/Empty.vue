<script setup>
import Offline from "@icons/Offline.vue";

defineProps({
  text: { type: String, default: "Carregando" },
});
</script>

<template>
  <div class="size-full flex flex-col items-center justify-center gap-4 text-white/50">
    <Offline class="size-10" />
    <p>{{ text }}</p>
    <slot />
  </div>
</template>
