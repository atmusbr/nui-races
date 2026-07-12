<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import PageTitle from "@components/PageTitle.vue";
import Car from "@icons/Home.vue";
import ArrowRight from "@icons/ArrowRight.vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Mousewheel } from "swiper/modules";
import "swiper/css";

const settings = useSettingsStore();
</script>

<template>
  <div>
    <PageTitle :icon="Car" title="Página inicial"
      description="Selecione o modo de jogo abaixo para continuar. Seja qual for sua escolha, divirta-se correndo." />
    <div class="flex-1 w-full overflow-hidden">
      <Swiper class="h-full" :modules="[Mousewheel]"
        :slides-per-view="Object.keys(settings.modes).length > 3 ? 3.5 : Object.keys(settings.modes).length"
        :space-between="20" mousewheel>
        <SwiperSlide v-for="(mode, key) in settings.modes" :key="key">
          <div
            class="relative size-full overflow-hidden bg-white/[0.025] ring-1 ring-white/5 rounded-lg transition-colors hover:bg-white/5 group">
            <div
              class="absolute top-0 left-0 w-full h-full bg-cover bg-center [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2),rgb(0_0_0/0)85%)]"
              :style="{ backgroundImage: `url('./images/modes/background/${mode.Image}')` }" />
            <div class="relative size-full p-6 flex flex-col items-start gap-4">
              <div
                :class="['size-12 min-h-12 rounded-md flex items-center justify-center', theme.grayscale ? 'bg-white' : 'bg-main']">
                <img :src="`./images/modes/icon/${mode.Icon}`" class="size-8 object-contain object-center" /></div>
              <h1 class="font-semibold">{{ mode.Name }}</h1>
              <p class="flex-1 text-sm text-white/50" v-html="mode.Description" />
              <router-link :to="{ name: 'Routes', params: { mode: key } }"
                :class="['px-4 py-2 rounded-md flex items-center gap-2 text-sm transition-colors', theme.grayscale ? 'bg-white text-from hover:bg-neutral-300' : 'bg-main text-mainText hover:bg-mainHover']">Selecionar
                <ArrowRight class="size-4 min-w-4" />
              </router-link>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
    </div>
  </div>
</template>
