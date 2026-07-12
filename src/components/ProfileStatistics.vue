<script setup>
import { formatNumber as format} from "@utils/formatNumber"

defineProps({
  title: String,
  value: Number,
  image: String
});
</script>
<template>
  <div
    class="relative p-8 flex flex-col items-end justify-center gap-2 overflow-hidden bg-white/[0.025] ring-1 ring-white/5 rounded-md">
    <div class="absolute top-0 left-0 size-full">
      <img
        :src="`./images/profile/${image}.png`"
        class="size-full object-cover object-center opacity-20"
      />
      <div class="absolute top-0 left-0 size-full ring-1 ring-white/5 rounded-md" />
    </div>

    <div class="relative text-right">
      <div class="text-sm text-white/50">
        {{ title }}
      </div>
      <div
        :class="[
          'font-extrabold',
          value >= 100000 ? 'text-5xl' : 'text-6xl'
        ]"
      >
        {{ format(value) }}
      </div>
    </div>
  </div>
</template>
