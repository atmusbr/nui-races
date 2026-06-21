import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "@router";
import isBrowser from "@utils/isBrowser";
import "./style.css";

async function bootstrap() {
  // Mock de ambiente NUI só no dev e fora do CEF do FiveM. O `await` garante o
  // patch de `fetch` ativo ANTES do mount (registerTheme roda no onMounted).
  // Em produção o branch some e o mock nem entra no bundle.
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }

  createApp(App).use(createPinia()).use(router).mount("#app");
}

bootstrap();
