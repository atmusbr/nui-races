import { createRouter, createWebHashHistory } from "vue-router";

import Home from "@views/Home.vue";
import Records from "@views/Records.vue";
import Racing from "@views/Racing.vue";
import Results from "@views/Results.vue";
import Ranking from "@views/Ranking.vue";
import Market from "@views/Market.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/Records/:id", name: "Records", component: Records },
  { path: "/Racing", name: "Racing", component: Racing },
  { path: "/Results", name: "Results", component: Results },
  { path: "/Ranking", name: "Ranking", component: Ranking },
  { path: "/Market", name: "Market", component: Market },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
