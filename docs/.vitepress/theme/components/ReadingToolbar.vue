<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, watch } from "vue";
import { getScrollOffset, useData } from "vitepress";
import { useReading } from "../reading";

const {page}=useData();
const reading=useReading();
const path=computed(()=>"/"+page.value.relativePath.replace(/\.md$/,".html"));
const isArticle=computed(()=>/^\/(?:or-opt|reinforcement-learning|machine-learning|llm)\//.test(path.value)&&!path.value.endsWith("/index.html"));
const bookmark=computed(()=>reading.saved.value.some(x=>x.path===path.value));
let timer:number|undefined;
function record() {
  if(!isArticle.value)return;
  let section="";
  const boundary=getScrollOffset()+12;
  for(const heading of document.querySelectorAll<HTMLElement>(".vp-doc h2[id], .vp-doc h3[id], .vp-doc h4[id]")){
    if(!heading.getClientRects().length)continue;
    if(heading.getBoundingClientRect().top>boundary)break;
    section=heading.id;
  }
  if(reading.recent.value?.path===path.value && reading.recent.value.section===section)return;
  reading.record({path:path.value,title:page.value.title,section});
}
function onScroll() {
  if (timer!==undefined) return;
  timer=window.setTimeout(()=>{timer=undefined;record();},250);
}
function update() { if(timer!==undefined){clearTimeout(timer);timer=undefined;} nextTick(()=>requestAnimationFrame(record)); }
function flushScroll() {
  // Closing an idle tab must not overwrite a newer position or a cleared shelf.
  if(timer===undefined)return;
  clearTimeout(timer);
  timer=undefined;
  record();
}
watch(reading.recent, item=>{
  if(!item){clearTimeout(timer);timer=undefined;}
});
onMounted(()=>{update();window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("pagehide",flushScroll);});
onBeforeUnmount(()=>{clearTimeout(timer);window.removeEventListener("scroll",onScroll);window.removeEventListener("pagehide",flushScroll);});
watch(()=>page.value.relativePath,update);
</script>

<template>
  <nav v-if="isArticle" class="pk-doc-tools" aria-label="笔记操作">
    <button type="button" class="pk-btn" :aria-pressed="bookmark" @click="reading.toggle({path,title:page.title})">{{bookmark?'取消收藏':'收藏本页'}}</button>
  </nav>
</template>
