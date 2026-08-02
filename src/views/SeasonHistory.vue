<script setup>
import { computed, onMounted, ref } from "vue";

import { useSettingsStore } from "@stores/settings";

import fetchNui from "@utils/fetchNui";
import { formatNumber as format } from "@utils/formatNumber";
import { theme } from "@utils/theme";

import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Card from "@components/Card.vue";
import Dropdown from "@components/Dropdown.vue";

import Trophy from "@icons/Trophy.vue";
import User from "@icons/User.vue";
import Controller from "@icons/Controller.vue";
import Search from "@icons/Search.vue";
import ArrowDown from "@icons/ArrowDown.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const settings = useSettingsStore();

const loading = ref(true);
const tab = ref("runners");
const search = ref("");

const season = ref(null);
const availableSeasons = ref([]);
const runners = ref([]);
const crews = ref([]);

const filteredRunners = computed(() => {
	const query = search.value.trim().toLowerCase();
	if (!query) return runners.value;

	return runners.value.filter((runner) =>
		runner.Name.toLowerCase().includes(query)
	);
});

const filteredCrews = computed(() => {
	const query = search.value.trim().toLowerCase();
	if (!query) return crews.value;

	return crews.value.filter((crew) => crew.Name.toLowerCase().includes(query));
});

const medal = (index) => {
	return [TrophyFirst, TrophySecond, TrophyThird][index];
};

const medalClass = (index) => {
	if (index === 0) return "text-gold";
	if (index === 1) return "text-silver";
	if (index === 2) return "text-bronze";

	return "";
};

const rowClass = (index) => {
	if (index === 0) return "rounded-md bg-gold/30";
	if (index === 1) return "rounded-md bg-silver/30";
	if (index === 2) return "rounded-md bg-bronze/30";

	return "odd:bg-white/5 odd:rounded";
};

const level = (points) => {
	return (
		Math.max(
			0,
			Object.values(settings.ranks).findLastIndex(
				(rank) => points >= rank.Xp
			)
		) + 1
	);
};

const avatarError = (event) => {
	event.target.src = "./images/user.svg";
};

function load(target) {
	loading.value = true;

	fetchNui("SeasonHistory", target ? { Season: target } : {})
		.then((data) => {
			if (!data) return;

			season.value = data.Season || null;
			availableSeasons.value = Array.isArray(data.AvailableSeasons)
				? data.AvailableSeasons
				: [];
			runners.value = Array.isArray(data.Runners) ? data.Runners : [];
			crews.value = Array.isArray(data.Crews) ? data.Crews : [];
		})
		.finally(() => {
			loading.value = false;
		});
}

onMounted(() => {
	load();
});
</script>

<template>
	<div>
		<PageTitle
			:icon="Trophy"
			title="Histórico de Temporadas"
			description="Confira a colocação final de corredores e grupos em cada temporada já encerrada."
			back="Ranking"
		/>

		<Loading
			v-if="loading"
			text="Buscando histórico de temporadas..."
		/>

		<Empty
			v-else-if="!availableSeasons.length"
			text="Nenhuma temporada foi encerrada ainda."
		/>

		<template v-else>
			<div class="w-full p-1 mb-4 !rounded-lg bg-white/[0.025] ring-1 ring-white/5">
				<div class="relative grid grid-cols-2">
					<div
						:class="[
							'absolute top-0 left-0 w-1/2 h-full rounded-md bg-main transition-transform',
							{
								'translate-x-full': tab !== 'runners',
							},
						]"
					/>

					<button
						@click="tab = 'runners'"
						:class="[
							'relative flex items-center justify-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-colors',
							tab === 'runners'
								? theme.grayscale
									? 'text-from'
									: 'text-mainText'
								: 'text-white/50 hover:text-white/75',
						]"
					>
						<User class="size-4" />
						Corredores
					</button>

					<button
						@click="tab = 'crews'"
						:class="[
							'relative flex items-center justify-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-colors',
							tab === 'crews'
								? theme.grayscale
									? 'text-from'
									: 'text-mainText'
								: 'text-white/50 hover:text-white/75',
						]"
					>
						<Controller class="size-4" />
						Grupos de Corrida
					</button>
				</div>
			</div>

			<div class="flex items-center gap-4 mb-4">
				<div class="relative flex-1">
					<Search
						class="absolute -translate-y-1/2 pointer-events-none right-4 top-1/2 size-4 text-white/50"
					/>

					<input
						v-model="search"
						type="text"
						placeholder="Pesquisar por nome..."
						:class="[
							'relative z-10 w-full py-2 pl-4 pr-12 transition rounded-md bg-white/[0.025] ring-1 ring-white/5',
							theme.grayscale ? 'focus:ring-white' : 'focus:ring-main',
						]"
					/>
				</div>

				<div class="flex items-center gap-2">
					<p class="text-sm whitespace-nowrap text-white/50">Temporada:</p>

					<Dropdown>
						<template #trigger="{ isOpen }">
							<Card
								:class="[
									'flex items-center px-4 py-2 transition w-52',
									isOpen
										? theme.grayscale
											? '!ring-white'
											: '!ring-main'
										: '',
								]"
							>
								<p class="flex-1 truncate">
									{{ season ? `Temporada ${season}` : "Selecione" }}
								</p>

								<ArrowDown class="size-4 min-w-4 text-white/50" />
							</Card>
						</template>

						<template #content="{ close }">
							<div
								class="p-2 mt-1 space-y-0.5 overflow-hidden overflow-y-auto rounded-lg bg-default ring-1 ring-white/20 max-h-64 scrollbar-hide"
							>
								<button
									v-for="option in availableSeasons"
									:key="option"
									:class="[
										'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
										option === season
											? theme.grayscale
												? 'bg-white text-from ring-white'
												: 'bg-main text-mainText ring-main'
											: theme.grayscale
												? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
												: 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
									]"
									@click="
										close();
										load(option);
									"
								>
									Temporada {{ option }}
								</button>
							</div>
						</template>
					</Dropdown>
				</div>
			</div>

			<div class="flex flex-col flex-1 w-full gap-4 overflow-hidden">
				<template v-if="tab === 'runners'">
					<Empty
						v-if="!filteredRunners.length"
						text="Nenhum corredor encontrado nesta temporada."
					/>

					<template v-else>
						<div class="flex items-center w-full text-white/50">
							<div class="w-[10%] min-w-[10%] px-3 py-2 text-center">
								Posição
							</div>

							<div class="flex-1 px-3 py-2 text-center">
								Nome
							</div>

							<div class="w-[14%] min-w-[14%] px-3 py-2 text-center">
								Rank
							</div>

							<div class="w-[18%] min-w-[18%] px-3 py-2 text-center">
								Pontos
							</div>

							<div class="w-[18%] min-w-[18%] px-3 py-2 text-center">
								Recompensa
							</div>
						</div>

						<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
							<div
								v-for="(runner, index) in filteredRunners"
								:key="`${season}-${runner.Position}`"
								:class="[
									'flex items-center w-full',
									rowClass(index),
								]"
							>
								<div
									:class="[
										'py-2 px-3 text-center w-[10%] min-w-[10%] truncate',
										index < 3
											? `flex items-center justify-center ${medalClass(index)}`
											: '',
									]"
								>
									<component
										v-if="index < 3"
										:is="medal(index)"
										class="size-6"
									/>

									<template v-else>
										{{ runner.Position }}
									</template>
								</div>

								<div
									class="flex items-center justify-center flex-1 gap-2 px-3 py-2 overflow-hidden text-center"
								>
									<div class="size-6 min-w-6">
										<img
											:src="runner.Avatar"
											class="object-cover object-center rounded-full size-full"
											@error="avatarError"
										/>
									</div>

									<span class="truncate">
										{{ runner.Tag ? `[${runner.Tag}] ` : "" }}{{ runner.Name }}
									</span>
								</div>

								<div
									class="flex items-center justify-center w-[14%] min-w-[14%] px-3 py-2"
								>
									<img
										:src="`./images/ranks/${level(runner.LifetimePoints)}.png`"
										class="size-6"
									/>
								</div>

								<div class="w-[18%] min-w-[18%] px-3 py-2 text-center truncate">
									{{ format(runner.Points) }}
								</div>

								<div
									class="flex items-center justify-center w-[18%] min-w-[18%] gap-2 px-3 py-2 text-center truncate"
								>
									{{ format(runner.Reward) }}

									<Trophy
										v-if="runner.RewardItem"
										v-tooltip="'Também recebeu um troféu de temporada'"
										class="text-amber-500 size-4 min-w-4"
									/>
								</div>
							</div>
						</div>
					</template>
				</template>

				<template v-else>
					<Empty
						v-if="!filteredCrews.length"
						text="Nenhum grupo encontrado nesta temporada."
					/>

					<template v-else>
						<div class="flex items-center w-full text-white/50">
							<div class="w-[12%] min-w-[12%] px-3 py-2 text-center">
								Posição
							</div>

							<div class="flex-1 px-3 py-2 text-center">
								Grupo
							</div>

							<div class="w-[18%] min-w-[18%] px-3 py-2 text-center">
								Membros
							</div>

							<div class="w-[20%] min-w-[20%] px-3 py-2 text-center">
								Pontos
							</div>
						</div>

						<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
							<div
								v-for="(crew, index) in filteredCrews"
								:key="`${season}-${crew.Position}`"
								:class="[
									'flex items-center w-full',
									rowClass(index),
								]"
							>
								<div
									:class="[
										'py-2 px-3 text-center w-[12%] min-w-[12%] truncate',
										index < 3
											? `flex items-center justify-center ${medalClass(index)}`
											: '',
									]"
								>
									<component
										v-if="index < 3"
										:is="medal(index)"
										class="size-6"
									/>

									<template v-else>
										{{ crew.Position }}
									</template>
								</div>

								<div
									class="flex items-center justify-center flex-1 gap-2 px-3 py-2 overflow-hidden text-center"
								>
									<span class="font-semibold text-white/50">
										[{{ crew.Tag }}]
									</span>

									<span class="truncate">
										{{ crew.Name }}
									</span>
								</div>

								<div class="w-[18%] min-w-[18%] px-3 py-2 text-center truncate">
									{{ format(crew.Members) }}
								</div>

								<div class="w-[20%] min-w-[20%] px-3 py-2 text-center truncate">
									{{ format(crew.Points) }}
								</div>
							</div>
						</div>
					</template>
				</template>
			</div>
		</template>
	</div>
</template>
