<template>
  <div></div>
</template>

<script setup lang="ts">
import { navigateTo } from "#app";

// 自动重定向到课程包列表页
navigateTo("/editor/course-packs", { replace: true });
</script>

<script lang="ts">
export default {
  layout: "editor",
  middleware: ["editor-auth"],
};
</script>
