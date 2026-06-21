<script setup>
import { useRoute } from "vue-router";
import { theme } from "@utils/theme";
import vTooltip from "@directives/tooltip";

defineProps({
  as: { type: String, default: "a" },
  name: { type: String, default: undefined },
  title: { type: String, required: true },
  icon: { type: [Object, Function], required: true },
  onClick: { type: Function, default: undefined },
});

const route = useRoute();
</script>

<template>
  <component
    :is="as === 'button' ? 'button' : 'router-link'"
    v-tooltip="title"
    :to="as === 'a' ? { name } : undefined"
    :class="
      as === 'button'
        ? 'p-2 transition-colors text-white/50 hover:text-white'
        : route.name === name || route.meta?.route === name
          ? theme.grayscale
            ? 'p-2 transition-colors drop-shadow-white text-white'
            : 'p-2 transition-colors drop-shadow-menu text-main'
          : 'p-2 transition-colors text-white/50 hover:text-white'
    "
    @click="onClick"
  >
    <component :is="icon" class="size-5 min-w-max" />
  </component>
</template>
