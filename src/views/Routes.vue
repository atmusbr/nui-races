<script setup>
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Car from "@icons/Home.vue";
import Ranking from "@icons/Ranking.vue";
import Clock from "@icons/Clock.vue";
import Star from "@icons/Star.vue";
import formatTime from "@utils/formatTime";
const route = useRoute(); const router = useRouter(); const settings = useSettingsStore();
const mode = computed(() => settings.modes[Array.isArray(route.params.mode) ? route.params.mode[0] : route.params.mode]);
onMounted(() => { if (!mode.value) router.push({ name: "Home" }); });
function run(index) { fetchNui("Run", { Mode: route.params.mode, Route: index + 1 }); settings.display = false; }
</script>
<template><div><PageTitle :icon="Car" title="Corridas" description="Selecione o circuito de corrida abaixo para iniciar a corrida e competir contra outros corredores." back="Home"/><div class="flex-1 w-full overflow-hidden overflow-y-auto scrollbar-hide grid grid-cols-4 gap-4 auto-rows-min"><div v-for="(item,index) in settings.routes" :key="`route-${index}`" :class="['relative overflow-hidden w-full aspect-[4/3] ring-1 ring-white/5 rounded-lg transition flex flex-col',theme.grayscale?'hover:bg-white/20 hover:ring-white':'hover:bg-main/20 hover:ring-main']"><div class="absolute top-0 left-0 w-full h-5/6"><img :src="`images/routes/${item.Image}`" class="w-full h-full object-cover object-center [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.2)0%,rgb(0_0_0/0.9)50%,rgb(0_0_0/0)100%)]"/></div><div class="relative h-full flex items-end justify-between gap-2 pb-4 pl-4"><div><h1 class="relative font-bold text-lg">{{item.Name}}</h1><p class="text-white/50 text-xs">{{item.Coords.length}} checkpoints</p><p class="text-white/50 text-xs">{{item.Positions.length}} corredores</p></div><div class="flex flex-col items-end gap-1"><div v-if="mode?.AgainstTime" class="flex items-center justify-end gap-1 pr-4"><Clock class="size-3.5 min-w-5"/><p class="text-right text-xs font-medium">{{formatTime(item.Time)}}</p></div><button :class="['bg-white/10 text-white/50 text-sm transition-colors py-1 pl-2 pr-4 rounded-l-md',theme.grayscale?'hover:bg-white hover:text-from':'hover:bg-main hover:text-mainText']" @click="run(index)">Selecionar</button></div></div><div class="absolute top-2 left-2 rounded-md p-1 flex items-center gap-1"><Star v-for="difficulty in item.Difficulty" :key="`star-${index}-${difficulty}`" class="size-3 text-amber-500"/></div><router-link v-tooltip="'Visualizar Recordes'" :to="{name:'Records',params:{mode:route.params.mode,id:index}}" :class="['absolute top-2 right-2 size-6 min-w-6 rounded-md flex items-center justify-center transition-colors text-white/75',theme.grayscale?'hover:bg-white hover:text-from':'hover:bg-main hover:text-mainText']"><Ranking class="size-4"/></router-link></div></div></div></template>
