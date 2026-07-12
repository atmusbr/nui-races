<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@utils/theme";
import { notify } from "@stores/notifications";
import { formatNumber as format } from "@utils/formatNumber";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Bag from "@icons/Bag.vue";
import Car from "@icons/Car.vue";

useSettingsStore();
const loading = ref(true);
const platinums = ref(0);
const vehicles = ref({});
const renting = ref(false);
const selectedModel = ref(null);
const dialog = ref(false);

const list = computed(() =>
  Object.entries(vehicles.value)
    .map(([key, data]) => {
      const info = theme.value.vehicles[key];
      return info ? { Key: key, ...data, Data: info } : null;
    })
    .filter(Boolean),
);
const selected = computed(() =>
  list.value.find((v) => v.Key === selectedModel.value),
);

const onImageError = (e) => {
  e.target.src = "./images/vehicle-unknown.png";
};
const openDialog = (state, model) => {
  if (state) {
    renting.value = false;
    selectedModel.value = model;
  }
  dialog.value = state;
};
const confirm = () => {
  if (renting.value) return;
  if (!selected.value) return;
  if (platinums.value < selected.value.Price) {
    notify({
      type: "vermelho",
      title: "Erro",
      text: "Platinas insuficientes.",
    });
    return;
  }
  renting.value = true;
  fetchNui("RentalVehicle", { Model: selectedModel.value })
    .then((res) => {
      if (res && selected.value) {
        platinums.value -= selected.value.Price;
        selected.value.Stock--;
      }
    })
    .finally(() => openDialog(false));
};

onMounted(() => {
  loading.value = true;
  fetchNui("Market")
    .then((res) => {
      if (!res) return;
      const { Platinums, Vehicles } = res;
      platinums.value = Platinums;
      vehicles.value = Vehicles;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Bag"
      title="Aluguel de veículos"
      description="Transforme suas platinas em veículos incríveis! Veja os modelos disponíveis e alugue o que desejar."
    >
      <template #append>
        <div class="flex flex-col items-end text-right">
          <p class="text-sm text-white/50">Saldo atual</p>
          <div class="bg-white/[0.025] border border-white/5 py-1 px-3 rounded">
            {{ format(platinums) }} platina{{ platinums !== 1 ? "s" : "" }}
          </div>
        </div>
      </template>
    </PageTitle>
    <div class="flex-1 w-full flex flex-col overflow-hidden gap-4">
      <Loading v-if="loading" text="Carregando veículos..." />
      <Empty v-else-if="list.length <= 0" text="Nenhum veículo disponível." />
      <div
        v-else
        class="w-full flex-1 grid grid-cols-2 auto-rows-min gap-4 overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="vehicle in list"
          :key="vehicle.Key"
          :class="[
            'relative w-full rounded-md bg-white/[0.025] border border-white/5 py-4 px-8 flex items-center gap-2 group',
            vehicle.Stock === 0 ? 'opacity-50' : '',
          ]"
          @click="openDialog(true, vehicle.Key)"
        >
          <div
            v-if="vehicle.Stock > 0"
            class="cursor-pointer absolute top-0 left-0 w-full h-full opacity-0 border rounded-md transition-opacity group-hover:opacity-100 z-20 text-sm flex items-center justify-center gap-3 text-center backdrop-blur-[0.25rem] before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-md before:bg-from/60"
            :class="[
              theme.grayscale
                ? 'border-white text-white bg-white/40'
                : 'border-main text-mainText bg-main/60',
            ]"
          >
            <p class="relative text-xl font-semibold">Alugar veículo</p>
          </div>
          <img
            :src="'images/bg-vehicle.png'"
            loading="lazy"
            class="absolute top-0 right-0 w-full h-full object-cover object-center z-0 [mask-image:linear-gradient(to_left,rgb(0_0_0/0.5)0%,rgb(0_0_0/0.025)60%)]"
          />
          <div
            class="relative z-10 flex-1 flex flex-col items-start gap-2 overflow-hidden"
          >
            <p class="text-xl font-semibold">{{ vehicle.Data.Name }}</p>
            <p
              class="bg-main/10 text-main border border-main/50 text-xs font-semibold rounded-md py-0.5 px-1.5 transition-colors"
            >
              {{ format(vehicle.Price) }} platina{{
                vehicle.Price != 1 ? "s" : ""
              }}
            </p>
            <p
              class="bg-white/5 border border-white/5 text-white/50 text-xs font-semibold rounded-md py-0.5 px-1.5 transition-colors"
            >
              {{ format(vehicle.Stock || 0) }} em estoque
            </p>
          </div>
          <div class="relative z-10 h-32 aspect-video">
            <img
              :src="`images/vehicles/${vehicle.Key}.png`"
              loading="lazy"
              class="size-full object-contain object-center"
              @error="onImageError"
            />
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="!!dialog && !!selected"
      :icon="Bag"
      title="Alugar Veículo"
      confirm-text="Confirmar"
      :loading="renting"
      @close="openDialog(false)"
      @confirm="confirm"
    >
      <p v-if="selected" class="text-center text-white/50">
        Deseja alugar o veículo
        <span
          :class="[
            'font-semibold',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          >{{ selected.Data.Name }}</span
        >
        pagando
        <span
          :class="[
            'font-semibold',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
          >{{ format(selected.Price) }} platina{{
            selected.Price != 1 ? "s" : ""
          }}</span
        >?
      </p>
    </Dialog>
  </div>
</template>
