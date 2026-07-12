<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import RankingIcon from "@icons/Ranking.vue";
import User from "@icons/User.vue";
import Controller from "@icons/Controller.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const settings = useSettingsStore();
const loading = ref(true); const tab = ref("runners"); const runners = ref([]); const crews = ref([]);
const sortedRunners = computed(() => runners.value.sort((a,b) => b.Points-a.Points));
const current = computed(() => { const i=sortedRunners.value.findIndex(e=>e.Passport===settings.player.Passport); return i===-1?null:{...sortedRunners.value[i],position:i+1}; });
const sortedCrews = computed(() => crews.value.sort((a,b)=>b.Points-a.Points));
const medal = i => [TrophyFirst,TrophySecond,TrophyThird][i];
const medalClass = i => i===0?"text-gold":i===1?"text-silver":"text-bronze";
const rowClass = i => i<3?`rounded-md ${i===0?'bg-gold/30':i===1?'bg-silver/30':'bg-bronze/30'}`:"odd:bg-white/5 odd:rounded";
const avatarError=e=>{e.target.src="./images/user.svg"};
onMounted(()=>fetchNui("RankingGlobal").then(data=>{if(data&&Array.isArray(data.Crews)&&Array.isArray(data.Runners)){runners.value=data.Runners;crews.value=data.Crews}}).finally(()=>loading.value=false));
</script>
<template><div>
  <PageTitle :icon="RankingIcon" title="Ranking Geral de Corridas" description="Confira abaixo os recordes das corridas. Veja a posição, o nome dos corredores, seus veículos e os tempos registrados." />
  <div class="bg-white/[0.025] ring-1 ring-white/5 rounded-md w-full p-1 !rounded-lg"><div class="relative grid grid-cols-2"><div :class="['absolute top-0 left-0 w-1/2 h-full bg-main rounded-md transition-transform',{'translate-x-full':tab!=='runners'}]"/><button @click="tab='runners'" :class="['relative flex items-center justify-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors',tab==='runners'?(theme.grayscale?'text-from':'text-mainText'):'text-white/50 hover:text-white/75']"><User class="size-4"/>Corredores</button><button @click="tab='crews'" :class="['relative flex items-center justify-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors',tab==='crews'?(theme.grayscale?'text-from':'text-mainText'):'text-white/50 hover:text-white/75']"><Controller class="size-4"/>Grupos de Corrida</button></div></div>
  <div class="flex-1 w-full flex flex-col overflow-hidden gap-4"><Loading v-if="loading" text="Buscando lista de corredores..."/>
  <template v-else-if="tab==='runners'"><Empty v-if="!sortedRunners.length" text="Nenhum corredor correu ainda."/><template v-else><div class="flex items-center w-full text-white/50"><div class="py-2 px-3 text-center w-[12%] min-w-[12%]">Posição</div><div class="py-2 px-3 text-center flex-1">Nome</div><div class="py-2 px-3 text-center w-[18%] min-w-[18%]">Rank</div><div class="py-2 px-3 text-center w-[20%] min-w-[20%]">Experiência</div></div><div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-2"><div v-for="(runner,i) in sortedRunners.slice(0,50)" :key="runner.Passport" :class="['flex items-center w-full',rowClass(i)]"><div :class="['py-2 px-3 text-center w-[12%] min-w-[12%] truncate',i<3?`flex items-center justify-center ${medalClass(i)}`:'']"><component v-if="i<3" :is="medal(i)" class="size-6"/><template v-else>{{i+1}}</template></div><div class="py-2 px-3 text-center flex-1 overflow-hidden flex items-center justify-center gap-2"><div class="size-6 min-w-6"><img :src="runner.Avatar" @error="avatarError" class="size-full rounded-full object-cover object-center"/></div><span class="truncate">{{runner.Tag?`[${runner.Tag}] `:''}}{{runner.Name}}</span></div><div class="py-2 px-3 text-center w-[18%] min-w-[18%] flex items-center justify-center"><img :src="`./images/ranks/${Math.max(0,Object.values(settings.ranks).findLastIndex(r=>runner.Points>=r.Xp))+1}.png`" class="size-6"/></div><div class="py-2 px-3 text-center w-[20%] min-w-[20%] truncate">{{new Intl.NumberFormat('pt-BR').format(runner.Points)}}</div></div></div><div v-if="current&&current.position>50" :class="['flex items-center rounded-md border text-center',theme.grayscale?'bg-white/5 border-white/15':'bg-main/15 border-main/50']"><div class="py-2 px-3 text-center w-[12%] min-w-[12%] truncate">{{current.position}}</div><div class="py-2 px-3 text-center flex-1 truncate">{{current.Name}}</div><div class="py-2 px-3 text-center w-[18%] min-w-[18%] flex items-center justify-center"><img :src="`./images/ranks/${Math.max(0,Object.values(settings.ranks).findLastIndex(r=>current.Points>=r.Xp))+1}.png`" class="size-6"/></div><div class="py-2 px-3 text-center w-[20%] min-w-[20%] truncate">{{new Intl.NumberFormat('pt-BR').format(current.Points||0)}}</div></div></template></template>
  <template v-else><Empty v-if="!sortedCrews.length" text="Nenhum grupo de corrida registrado ainda."/><template v-else><div class="flex items-center w-full text-white/50"><div class="py-2 px-3 text-center w-[12%] min-w-[12%]">Posição</div><div class="py-2 px-3 text-center flex-1">Crew</div><div class="py-2 px-3 text-center w-[18%] min-w-[18%]">Membros</div><div class="py-2 px-3 text-center w-[20%] min-w-[20%]">Experiência</div></div><div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-2"><div v-for="(crew,i) in sortedCrews" :key="crew.Tag" :class="['flex items-center w-full',rowClass(i)]"><div :class="['py-2 px-3 text-center w-[12%] min-w-[12%] truncate',i<3?`flex items-center justify-center ${medalClass(i)}`:'']"><component v-if="i<3" :is="medal(i)" class="size-6"/><template v-else>{{i+1}}</template></div><div class="py-2 px-3 text-center flex-1 overflow-hidden flex items-center justify-center gap-2"><span class="font-semibold text-white/50">[{{crew.Tag}}]</span><span class="truncate">{{crew.Name}}</span></div><div class="py-2 px-3 text-center w-[18%] min-w-[18%] truncate">{{new Intl.NumberFormat('pt-BR').format(crew.Members)}}</div><div class="py-2 px-3 text-center w-[20%] min-w-[20%] truncate">{{new Intl.NumberFormat('pt-BR').format(crew.Points)}}</div></div></div></template></template>
  </div>
</div></template>
