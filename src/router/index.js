import { createRouter, createWebHashHistory } from "vue-router";

import Home from "@views/Home.vue";
import Records from "@views/Records.vue";
import Racing from "@views/Racing.vue";
import Results from "@views/Results.vue";
import Ranking from "@views/Ranking.vue";
import SeasonHistory from "@views/SeasonHistory.vue";
import RouteEditor from "@views/RouteEditor.vue";
import RouteEditorForm from "@views/RouteEditorForm.vue";
import Market from "@views/Market.vue";
import Routes from "@views/Routes.vue";
import Crew from "@views/Crew.vue";
import Profile from "@views/Profile.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/Routes/:mode", name: "Routes", component: Routes },
  { path: "/Records/:mode/:id", name: "Records", component: Records },
  { path: "/Racing", name: "Racing", component: Racing },
  { path: "/Results", name: "Results", component: Results },
  { path: "/Ranking", name: "Ranking", component: Ranking },
  { path: "/SeasonHistory", name: "SeasonHistory", component: SeasonHistory, meta: { route: "Ranking" } },
  { path: "/RouteEditor", name: "RouteEditor", component: RouteEditor },
  { path: "/RouteEditorCreate", name: "RouteEditorCreate", component: RouteEditorForm, meta: { route: "RouteEditor" } },
  { path: "/RouteEditorEdit/:id", name: "RouteEditorEdit", component: RouteEditorForm, meta: { route: "RouteEditor" } },
  { path: "/Market", name: "Market", component: Market },
  { path: "/Crew", name: "Crew", component: Crew },
  { path: "/Profile", name: "Profile", component: Profile },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
