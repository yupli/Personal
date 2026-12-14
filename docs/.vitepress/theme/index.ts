import { h } from "vue";
import DefaultTheme from "vitepress/theme";
import SiteSearch from "./components/SiteSearch.vue";
import ReadingToolbar from "./components/ReadingToolbar.vue";
import ReadingShelf from "./components/ReadingShelf.vue";
import DocumentTools from "./components/DocumentTools.vue";
import ChapterOutline from "./components/ChapterOutline.vue";
import "./custom.css";
import "./site-tools.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ router }: import("vitepress").EnhanceAppContext) {
    if (import.meta.env.SSR) return;
    let pending = "";
    router.onBeforePageLoad = href => {
      pending = href;
      document.getElementById("VPContent")?.setAttribute("aria-busy", "true");
    };
    router.onAfterRouteChange = href => {
      if (pending !== href) return;
      document.getElementById("VPContent")?.removeAttribute("aria-busy");
    };
  },
  Layout: () => h(DefaultTheme.Layout, null, {
    "nav-bar-content-before": () => h(SiteSearch),
    "doc-before": () => h(ReadingToolbar),
    "sidebar-nav-after": () => h(ChapterOutline),
    "home-features-after": () => h(ReadingShelf),
    "layout-bottom": () => h(DocumentTools),
  }),
};
