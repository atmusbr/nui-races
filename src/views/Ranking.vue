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

import RankingIcon from "@icons/Ranking.vue";
import User from "@icons/User.vue";
import Controller from "@icons/Controller.vue";
import Trophy from "@icons/Trophy.vue";
import Clock from "@icons/Clock.vue";
import ArrowRight from "@icons/ArrowRight.vue";
import TrophyFirst from "@icons/TrophyFirst.vue";
import TrophySecond from "@icons/TrophySecond.vue";
import TrophyThird from "@icons/TrophyThird.vue";

const settings = useSettingsStore();

const loading = ref(true);

const tab = ref("runners");

const runners = ref([]);
const crews = ref([]);
const season = ref(null);

const sortedRunners = computed(() => {
	return [...runners.value].sort((a, b) => b.SeasonPoints - a.SeasonPoints);
});

const sortedCrews = computed(() => {
	return [...crews.value].sort((a, b) => b.SeasonPoints - a.SeasonPoints);
});

const seasonDaysLeft = computed(() => {
	if (!season.value?.EndsAt) return null;
	return Math.max(
		0,
		Math.ceil((season.value.EndsAt * 1000 - Date.now()) / 86400000)
	);
});

const current = computed(() => {
	const index = sortedRunners.value.findIndex(
		(runner) => runner.Passport === settings.player.Passport
	);

	if (index === -1) {
		return null;
	}

	return {
		...sortedRunners.value[index],
		position: index + 1,
	};
});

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

const avatarError = (event) => {
	event.target.src = "./images/user.svg";
};

onMounted(() => {
	fetchNui("RankingGlobal")
		.then((data) => {
			if (
				data &&
				Array.isArray(data.Runners) &&
				Array.isArray(data.Crews)
			) {
				runners.value = data.Runners;
				crews.value = data.Crews;
			}
		})
		.finally(() => {
			loading.value = false;
		});

	fetchNui("Season").then((data) => {
		if (data && typeof data.Number === "number") {
			season.value = data;
		}
	});
});
</script>

<template>
	<div>
		<PageTitle
			:icon="RankingIcon"
			title="Ranking Geral de Corridas"
			description="Confira abaixo os recordes das corridas. Veja a posição, o nome dos corredores, seus veículos e os tempos registrados."
		/>

		<Card
			v-if="season"
			class="flex items-center justify-between gap-4 p-4 mb-4"
		>
			<div class="flex items-center gap-4">
				<div
					:class="[
						'flex items-center justify-center rounded-md size-12 min-w-12',
						theme.grayscale ? 'bg-white/10' : 'bg-main/20',
					]"
				>
					<Trophy
						:class="[
							'size-6',
							theme.grayscale ? 'text-white/75' : 'text-main',
						]"
					/>
				</div>

				<div>
					<p class="text-xs text-white/50">Temporada atual</p>
					<p class="text-2xl font-extrabold">Temporada {{ season.Number }}</p>
				</div>
			</div>

			<div class="flex items-center gap-4">
				<div class="flex items-center gap-2 text-sm text-white/75">
					<Clock class="size-4 min-w-4" />
					<span>{{ seasonDaysLeft }} {{ seasonDaysLeft === 1 ? "dia restante" : "dias restantes" }}</span>
				</div>

				<router-link
					:to="{ name: 'SeasonHistory' }"
					:class="[
						'flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors rounded-md',
						theme.grayscale
							? 'bg-white/10 hover:bg-white/20'
							: 'bg-main/20 hover:bg-main/30 text-main',
					]"
				>
					Ver histórico
					<ArrowRight class="size-4 min-w-4" />
				</router-link>
			</div>
		</Card>

		<div class="w-full p-1 !rounded-lg bg-white/[0.025] ring-1 ring-white/5">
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

		<div class="flex flex-col flex-1 w-full gap-4 overflow-hidden">
			<Loading
				v-if="loading"
				text="Buscando lista de corredores..."
			/>

			<template v-else-if="tab === 'runners'">
				<Empty
					v-if="!sortedRunners.length"
					text="Nenhum corredor correu ainda."
				/>

				<template v-else>
					<div class="flex items-center w-full text-white/50">
						<div class="w-[12%] min-w-[12%] px-3 py-2 text-center">
							Posição
						</div>

						<div class="flex-1 px-3 py-2 text-center">
							Nome
						</div>

						<div class="w-[18%] min-w-[18%] px-3 py-2 text-center">
							Rank
						</div>

						<div class="w-[20%] min-w-[20%] px-3 py-2 text-center">
							Experiência
						</div>
					</div>

					<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
						<div
							v-for="(runner, index) in sortedRunners.slice(0, 50)"
							:key="runner.Passport"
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
									{{ index + 1 }}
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
								class="flex items-center justify-center w-[18%] min-w-[18%] px-3 py-2"
							>
								<img
									:src="`./images/ranks/${level(runner.Points)}.png`"
									class="size-6"
								/>
							</div>

							<div
								class="w-[20%] min-w-[20%] px-3 py-2 text-center truncate"
							>
								{{ format(runner.SeasonPoints) }}
							</div>
						</div>
					</div>

					<div
						v-if="current && current.position > 50"
						:class="[
							'flex items-center rounded-md border text-center',
							theme.grayscale
								? 'bg-white/5 border-white/15'
								: 'bg-main/15 border-main/50',
						]"
					>
						<div class="w-[12%] min-w-[12%] px-3 py-2">
							{{ current.position }}
						</div>

						<div class="flex-1 px-3 py-2 truncate">
							{{ current.Name }}
						</div>

						<div
							class="flex items-center justify-center w-[18%] min-w-[18%] px-3 py-2"
						>
							<img
								:src="`./images/ranks/${level(current.Points)}.png`"
								class="size-6"
							/>
						</div>

						<div
							class="w-[20%] min-w-[20%] px-3 py-2 truncate"
						>
							{{ format(current.SeasonPoints || 0) }}
						</div>
					</div>
				</template>
			</template>

			<template v-else>
				<Empty
					v-if="!sortedCrews.length"
					text="Nenhum grupo de corrida registrado ainda."
				/>

				<template v-else>
					<div class="flex items-center w-full text-white/50">
						<div class="w-[12%] min-w-[12%] px-3 py-2 text-center">
							Posição
						</div>

						<div class="flex-1 px-3 py-2 text-center">
							Crew
						</div>

						<div class="w-[18%] min-w-[18%] px-3 py-2 text-center">
							Membros
						</div>

						<div class="w-[20%] min-w-[20%] px-3 py-2 text-center">
							Experiência
						</div>
					</div>

					<div class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
						<div
							v-for="(crew, index) in sortedCrews"
							:key="crew.Tag"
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
									{{ index + 1 }}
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

							<div
								class="w-[18%] min-w-[18%] px-3 py-2 text-center truncate"
							>
								{{ format(crew.Members) }}
							</div>

							<div
								class="w-[20%] min-w-[20%] px-3 py-2 text-center truncate"
							>
								{{ format(crew.SeasonPoints) }}
							</div>
						</div>
					</div>
				</template>
			</template>
		</div>
	</div>
</template>
