<template>
  <div class="text-center">
    <!-- 中文汉字显示 -->
    <div class="mb-2 mt-10 text-3xl font-bold dark:text-gray-50" style="font-family: 'Microsoft YaHei', 'SimHei', sans-serif;">
      {{ courseStore.currentStatement?.chinese || "你好" }}
    </div>

    <!-- 英文翻译显示 -->
    <div class="mb-4 text-lg text-gray-600 dark:text-gray-400">
      {{ courseStore.currentStatement?.english || "Hello" }}
    </div>

    <!-- 拼音提示（可切换显示/隐藏） -->
    <transition name="fade">
      <div
        v-if="showPinyin"
        class="mb-4 text-base text-blue-500 dark:text-blue-400"
        style="font-family: 'Arial', 'Helvetica', sans-serif;"
      >
        {{ courseStore.currentStatement?.soundmark || "nǐ hǎo" }}
      </div>
    </transition>

    <!-- 拼音提示切换按钮 -->
    <button
      @click="togglePinyin"
      class="mb-4 text-sm text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
      title="显示/隐藏拼音提示"
    >
      {{ showPinyin ? '隐藏拼音提示' : '显示拼音提示' }}
    </button>

    <MainQuestionInput placeholder="请输入拼音 (用空格分隔音节)" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

import { useCurrentStatementEnglishSound } from "~/composables/main/englishSound";
import { useAutoPlayEnglish } from "~/composables/user/sound";
import { useCourseStore } from "~/store/course";

const courseStore = useCourseStore();
const { playSound } = useCurrentStatementEnglishSound();
const { isAutoPlayEnglish } = useAutoPlayEnglish();

// 拼音提示显示状态
const showPinyin = ref(false);

onMounted(() => {
  handleAutoPlayEnglish();
});

watch(
  () => courseStore.currentStatement,
  () => {
    handleAutoPlayEnglish();
  },
);

function handleAutoPlayEnglish() {
  if (isAutoPlayEnglish()) {
    playSound();
  }
}

// 切换拼音提示显示/隐藏
function togglePinyin() {
  showPinyin.value = !showPinyin.value;
}
</script>

<style scoped>
/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
