<script setup lang="ts">
import { withBase } from "vitepress";
import { courseSlidesUrl, lessonGroups } from "../../lessons";
</script>

<template>
  <template v-for="group in lessonGroups" :key="group.text">
    <h3>{{ group.text }}</h3>
    <ol class="pk-lesson-list" role="list" :start="group.start">
      <li v-for="lesson in group.items" :key="lesson.link">
        <a :href="withBase(lesson.link)">{{ lesson.text }}</a>
      </li>
    </ol>
  </template>
  <ul class="pk-lesson-list" role="list">
    <li><a :href="withBase('/reinforcement-learning/appendix.html')">附录</a></li>
    <li><a :href="courseSlidesUrl">课件</a></li>
  </ul>
</template>
