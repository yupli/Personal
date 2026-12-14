<script setup lang="ts">
import { getScrollOffset, onContentUpdated, useData } from "vitepress";
import { nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";

const { frontmatter, theme } = useData();
const target = shallowRef<HTMLElement>();
const headings = shallowRef<{ element: HTMLElement; title: string; depth: number }[]>([]);
const activeId = ref("");
const list = ref<HTMLUListElement>();
let frame = 0;
let resizeObserver: ResizeObserver | undefined;

function syncHeadings() {
  const sidebar = document.querySelector<HTMLElement>("#VPSidebarNav");
  const article = document.querySelector<HTMLElement>(".VPDoc .vp-doc");
  if (!sidebar || !article) return;

  const chapter = [...sidebar.querySelectorAll<HTMLAnchorElement>(".VPSidebarItem > .item > a")]
    .find(link => link.origin === location.origin && !link.hash &&
      link.pathname.replace(/(?:\/index)?\.html$|\/$/g, "") ===
      location.pathname.replace(/(?:\/index)?\.html$|\/$/g, ""));
  target.value = chapter?.closest<HTMLElement>(".VPSidebarItem") ?? sidebar;

  const outline = frontmatter.value.outline ?? theme.value.outline;
  const range = typeof outline === "object" && !Array.isArray(outline) ? outline.level : outline;
  const [min, max] = range === "deep" ? [2, 6] : Array.isArray(range) ? range : [range ?? 2, range ?? 2];

  const entries: typeof headings.value = [];
  const levels: number[] = [];
  let ignoredLevel: number | undefined;
  for (const element of article.querySelectorAll<HTMLElement>("h2[id], h3[id], h4[id], h5[id], h6[id]")) {
    const level = Number(element.tagName[1]);
    if (ignoredLevel !== undefined && level > ignoredLevel) continue;
    ignoredLevel = undefined;
    if (element.classList.contains("ignore-header")) {
      ignoredLevel = level;
      continue;
    }
    if (outline === false || level < min || level > max) continue;
    while (levels.length && levels[levels.length - 1] >= level) levels.pop();
    const title = [...element.childNodes].filter(node =>
      !(node instanceof Element && node.matches(".header-anchor, .footnote-ref, .VPBadge"))
    ).map(node => node.textContent).join("").trim();
    if (!title) continue;
    entries.push({ element, title, depth: levels.length });
    levels.push(level);
  }
  headings.value = entries;

  resizeObserver?.disconnect();
  resizeObserver?.observe(article);
  void nextTick(() => {
    scheduleUpdate();
    revealActive();
  });
}

function updateActive() {
  frame = 0;
  if (target.value?.closest(".VPSidebar.open")) return;
  const scrollRoot = document.scrollingElement;
  if (window.scrollY > 0 && scrollRoot && scrollRoot.scrollHeight - window.innerHeight - window.scrollY <= 2) {
    activeId.value = [...headings.value].reverse().find(({element}) => element.getClientRects().length)?.element.id ?? "";
    return;
  }
  const boundary = getScrollOffset() + 12;
  let current = "";
  for (const { element } of headings.value) {
    const rect = element.getClientRects()[0];
    if (!rect) continue;
    if (rect.top > boundary) break;
    current = element.id;
  }
  activeId.value = current;
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateActive);
}

function revealActive() {
  const link = list.value?.querySelector<HTMLElement>('[aria-current="location"]') ??
    target.value?.querySelector<HTMLElement>(":scope > .item > a");
  const sidebar = link?.closest<HTMLElement>(".VPSidebar");
  if (!link || !sidebar) return;
  const item = link.getBoundingClientRect();
  const panel = sidebar.getBoundingClientRect();
  const curtain = sidebar.querySelector(".curtain")?.getBoundingClientRect();
  const top = Math.max(panel.top, curtain?.bottom ?? panel.top) + 8;
  const bottom = panel.bottom - 12;
  if (item.top < top) sidebar.scrollTop += item.top - top;
  else if (item.bottom > bottom) sidebar.scrollTop += item.bottom - bottom;
}

function jumpFromMobile(event: MouseEvent, heading: HTMLElement) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (target.value?.closest(".VPSidebar.open")) {
    document.querySelector<HTMLElement>(".Layout > .VPBackdrop")?.click();
    // VitePress handles the hash. Recalculate the position after the drawer releases scroll lock.
    void nextTick(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!heading.isConnected) return;
      window.scrollTo(0, window.scrollY + heading.getBoundingClientRect().top - getScrollOffset());
      scheduleUpdate();
    })));
  }
}

function preserveReadingPosition(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const chapter = event.target.closest<HTMLAnchorElement>(".VPSidebar.open .item a");
  if (chapter && chapter.pathname === location.pathname && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    document.querySelector<HTMLElement>(".Layout > .VPBackdrop")?.click();
  }
  if (!headings.value.length || !event.target.closest(".VPLocalNav .menu")) return;
  const top = window.scrollY;
  // The drawer focuses itself when opened. Keep that focus change from moving the document.
  void nextTick(() => requestAnimationFrame(() => {
    window.scrollTo(0, top);
    revealActive();
    scheduleUpdate();
  }));
}

onContentUpdated(syncHeadings);
watch(activeId, revealActive, { flush: "post" });
onMounted(() => {
  resizeObserver = new ResizeObserver(scheduleUpdate);
  syncHeadings();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", scheduleUpdate);
  document.addEventListener("click", preserveReadingPosition, true);
});
onUnmounted(() => {
  resizeObserver?.disconnect();
  cancelAnimationFrame(frame);
  window.removeEventListener("scroll", scheduleUpdate);
  window.removeEventListener("resize", scheduleUpdate);
  window.removeEventListener("hashchange", scheduleUpdate);
  document.removeEventListener("click", preserveReadingPosition, true);
});
</script>

<template>
  <Teleport v-if="target && headings.length" :to="target">
    <ul ref="list" class="chapter-outline" aria-label="章节细目">
      <li v-for="{ element, title, depth } in headings" :key="element.id" :style="{ '--outline-depth': depth }">
        <a
          :href="'#' + encodeURIComponent(element.id)"
          :aria-current="activeId === element.id ? 'location' : undefined"
          @click="jumpFromMobile($event, element)"
        >{{ title }}</a>
      </li>
    </ul>
  </Teleport>
</template>
