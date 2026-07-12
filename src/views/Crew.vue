<script setup>
import { ref, computed, onMounted } from "vue"; import { useSettingsStore } from "@stores/settings"; import { theme } from "@utils/theme"; import { notify } from "@stores/notifications"; import fetchNui from "@utils/fetchNui"; import PageTitle from "@components/PageTitle.vue"; import Loading from "@components/Loading.vue"; import Empty from "@components/Empty.vue"; import Dialog from "@components/Dialog.vue"; import Input from "@components/Input.vue"; import ButtonNew from "@components/ButtonNew.vue"; import Controller from "@icons/Controller.vue"; import Edit from "@icons/Edit.vue"; import Plus from "@icons/Plus.vue"; import Logout from "@icons/Logout.vue"; import Search from "@icons/Search.vue"; import Trash from "@icons/Trash.vue"; import Crown from "@icons/Crown.vue";
const settings = useSettingsStore(), loading = ref(true), joined = ref(false), crewName = ref(""), crewTag = ref(""), search = ref(""), leader = ref(null), members = ref([]), editDialog = ref(false), inviteDialog = ref(false), removeDialog = ref(false), leaveDialog = ref(false), busy = ref(false), name = ref(""), tag = ref(""), passport = ref(""), selected = ref(null), focusRef = ref(null);
const isLeader = computed(() => leader.value === settings.player.Passport), mode = computed(() => joined.value ? "edit" : "create"), selectedMember = computed(() => members.value.find(m => m.Passport === selected.value)), filtered = computed(() => search.value ? members.value.filter(m => m.Name.toLowerCase().includes(search.value.toLowerCase()) || m.Passport.toString().includes(search.value)) : members.value);
function load() { loading.value = true; fetchNui("Crew").then(data => { if (!data) return; joined.value = true; crewTag.value = data.Tag; crewName.value = data.Name; leader.value = data.Leader; members.value = data.Members }).finally(() => loading.value = false) }
function edit(state) { if (state) { busy.value = false; name.value = joined.value ? crewName.value : ""; tag.value = joined.value ? crewTag.value : ""; setTimeout(() => focusRef.value?.focus?.(), 100) } editDialog.value = state }
function save() { if (busy.value || !name.value || !tag.value) return; if (mode.value === "edit" && name.value === crewName.value && tag.value === crewTag.value) return edit(false); if (name.value.length < settings.limits.crew.min || name.value.length > settings.limits.crew.max) return notify({ type: "vermelho", title: "Erro", text: `O nome deve estar entre ${settings.limits.crew.min} e ${settings.limits.crew.max} caracteres.` }); busy.value = true; fetchNui(mode.value === "create" ? "CreateCrew" : "UpdateCrew", { Tag: tag.value, Name: name.value }).then(ok => ok && load()).finally(() => edit(false)) }
function invite(state) { if (state) { busy.value = false; passport.value = ""; setTimeout(() => focusRef.value?.focus?.(), 100) } inviteDialog.value = state } function confirmInvite() { if (busy.value || !passport.value) return; busy.value = true; fetchNui("InviteCrewMember", { Passport: parseInt(passport.value) }).finally(() => invite(false)) }
function remove(state, id) { if (state) { busy.value = false; selected.value = id || null } removeDialog.value = state } function confirmRemove() { if (busy.value || !selected.value) return; busy.value = true; fetchNui("RemoveCrewMember", { Passport: selected.value }).then(ok => { if (ok) { if (settings.player.Passport === selected.value) { joined.value = false; leader.value = null; members.value = [] } else { const i = members.value.findIndex(m => m.Passport === selected.value); if (i > -1) members.value.splice(i, 1) } } }).finally(() => remove(false)) }
function leave(state) { if (state) busy.value = false; leaveDialog.value = state } function confirmLeave() { if (busy.value) return; busy.value = true; fetchNui("RemoveCrewMember", { Passport: settings.player.Passport }).then(ok => { if (ok) { joined.value = false; leader.value = null; members.value = [] } }).finally(() => leave(false)) } const avatarError = e => e.target.src = "./images/user.svg";
onMounted(load);
</script>
<template>
  <div>
    <PageTitle v-if="!loading" :icon="Controller" :title="joined ? `[${crewTag}] ${crewName}` : 'Grupo de corrida'"
      :description="joined ? 'Acompanhe os membros do seu grupo, veja quem está ativo e fortaleça sua equipe nas corridas.' : 'Crie ou participe de um grupo de corrida para competir e evoluir ao lado de outros corredores.'">
      <template v-if="joined" #append>
        <div v-if="isLeader" class="flex items-center gap-2">
          <ButtonNew text="Editar" :icon="Edit" @click="edit(true)" />
          <ButtonNew text="Convidar membro" @click="invite(true)" />
        </div>
        <ButtonNew v-else text="Sair do grupo" :icon="Logout" @click="leave(true)" />
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando dados do grupo de corrida..." />
    <div v-else class="flex-1 w-full flex flex-col overflow-hidden gap-4"><template v-if="joined">
        <div class="relative">
          <Search class="absolute top-1/2 right-4 -translate-y-1/2 size-4 text-white/50 pointer-events-none" /><input
            v-model="search" type="text"
            :class="['relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded-md py-2 pl-4 pr-12 transition', theme.grayscale ? 'focus:ring-white' : 'focus:ring-main']"
            placeholder="Pesquisar por nome ou passaporte..." />
        </div>
        <div class="flex items-center w-full text-white/50">
          <div class="py-2 px-3 text-center w-[6%] min-w-[6%]">#</div>
          <div class="py-2 px-3 text-left flex-1">Membro</div>
          <div class="py-2 px-3 text-center w-[30%] min-w-[30%]">Atividade</div>
          <div class="py-2 px-3 text-center w-[10%] min-w-[10%]">Ações</div>
        </div>
        <Empty v-if="!filtered.length" text="Nenhum membro encontrado." />
        <div v-else class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide">
          <div v-for="member in filtered.sort((a, b) => b.Points - a.Points || a.Passport - b.Passport)"
            :key="`member-${member.Passport}`" class="flex items-center w-full odd:bg-white/5 odd:rounded">
            <div class="py-2 px-3 text-center w-[6%] min-w-[6%] flex items-center justify-center">
              <div class="size-6 min-w-6"><img
                  :src="`./images/ranks/${Math.max(0, Object.values(settings.ranks).findLastIndex(r => member.Points >= r.Xp)) + 1}.png`"
                  class="size-full object-contain object-center" /></div>
            </div>
            <div class="py-2 px-3 text-left flex-1 overflow-hidden flex items-center gap-2">
              <div class="size-8 min-w-8"><img :src="member.Avatar" @error="avatarError"
                  class="size-full rounded-full object-cover object-center" /></div><span class="truncate"><span
                  class="text-white/50">#{{ member.Passport }} -</span> {{ member.Name }}
                <Crown v-if="member.Passport === leader" v-tooltip="'Líder do grupo'"
                  class="inline ml-0.5 mb-0.5 text-amber-500 size-4" />
              </span>
            </div>
            <div class="py-2 px-3 text-center w-[30%] min-w-[30%] truncate text-white/75">{{ member.Status }}</div>
            <div class="py-2 px-3 text-center w-[10%] min-w-[10%] flex items-center justify-center gap-1.5"><button
                v-tooltip="'Remover'" :disabled="!isLeader"
                class="size-7 min-w-7 rounded-md flex items-center justify-center transition-colors disabled:bg-white/10 disabled:text-white/30 disabled:hover:bg-white/15 disabled:cursor-not-allowed bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white"
                @click="remove(true, member.Passport)">
                <Trash class="size-4" />
              </button></div>
          </div>
        </div>
      </template>
      <Empty v-else text="Você não participa de nenhum grupo de corrida.">
        <ButtonNew text="Criar meu próprio grupo" @click="edit(true)" />
      </Empty>
    </div>
    <Dialog :show="editDialog" :icon="mode === 'create' ? Plus : Edit" :title="mode === 'create' ? 'Criar grupo' : 'Editar grupo'"
      confirm-text="Confirmar" :loading="busy" @close="edit(false)" @confirm="save">
      <div class="space-y-4"><Input ref="focusRef" v-model="tag" label="Tag" placeholder="Digite o nome da tag"
          :disabled="busy" maska="AAAA" maska-tokens="A:[a-zA-Z0-9]" uppercase /><Input v-model="name" label="Nome"
          placeholder="Digite o nome do grupo" :disabled="busy" :max="settings.limits.crew.max" /></div>
    </Dialog>
    <Dialog :show="inviteDialog && isLeader" :icon="Plus" title="Novo membro" confirm-text="Confirmar" :loading="busy"
      @close="invite(false)" @confirm="confirmInvite"><Input ref="focusRef" v-model="passport" label="Passaporte"
        placeholder="Digite o passaporte" number :disabled="busy" /></Dialog>
    <Dialog :show="removeDialog && !!selectedMember && isLeader" :icon="Trash" title="Remover membro"
      confirm-text="Confirmar" :loading="busy" @close="remove(false)" @confirm="confirmRemove">
      <p v-if="selectedMember" class="text-white/50 text-center">Você tem certeza que deseja remover <strong
          :class="['font-extrabold', theme.grayscale ? 'text-white' : 'text-main']">#{{ selectedMember.Passport }} -
          {{ selectedMember.Name }}</strong> do grupo de corrida?</p>
    </Dialog>
    <Dialog :show="leaveDialog && !isLeader" :icon="Logout" title="Sair do grupo" confirm-text="Confirmar" :loading="busy"
      @close="leave(false)" @confirm="confirmLeave">
      <p class="text-white/50 text-center">Você tem certeza que deseja sair do grupo?</p>
    </Dialog>
  </div>
</template>
