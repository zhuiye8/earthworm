<template>
  <div class="animate-fade-in">
    <!-- 页头 -->
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900 dark:text-gray-100">我的课程包</h2>
        <p class="mt-2 text-gray-600 dark:text-gray-400">创建和管理您的课程包</p>
      </div>
      <UButton
        icon="i-heroicons-plus"
        size="lg"
        class="shadow-lg transition-transform hover:scale-105"
        @click="navigateTo('/editor/course-packs/new')"
      >
        创建课程包
      </UButton>
    </div>

    <!-- 搜索框 -->
    <div class="mb-8">
      <UInput
        v-model="searchQuery"
        icon="i-heroicons-magnifying-glass"
        placeholder="搜索课程包..."
        size="xl"
        class="shadow-sm"
      />
    </div>

    <!-- 加载状态 -->
    <div v-if="courseEditorStore.isLoading" class="flex items-center justify-center py-20">
      <div class="text-center">
        <div class="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
        <div class="text-gray-600 dark:text-gray-400">加载中...</div>
      </div>
    </div>

    <!-- 空状态 -->
    <div
      v-else-if="filteredCoursePacks.length === 0 && !searchQuery"
      class="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white/50 py-20 backdrop-blur-sm dark:border-gray-600 dark:bg-gray-800/50"
    >
      <div class="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30">
        <UIcon name="i-heroicons-book-open" class="h-12 w-12 text-primary-600 dark:text-primary-400" />
      </div>
      <h3 class="mb-2 text-xl font-semibold text-gray-900 dark:text-gray-100">还没有课程包</h3>
      <p class="mb-6 text-gray-600 dark:text-gray-400">创建您的第一个课程包开始吧</p>
      <UButton
        icon="i-heroicons-plus"
        size="lg"
        class="shadow-lg"
        @click="navigateTo('/editor/course-packs/new')"
      >
        创建第一个课程包
      </UButton>
    </div>

    <!-- 无搜索结果 -->
    <div
      v-else-if="filteredCoursePacks.length === 0 && searchQuery"
      class="flex flex-col items-center py-20 text-center"
    >
      <UIcon name="i-heroicons-magnifying-glass" class="mb-4 h-16 w-16 text-gray-300 dark:text-gray-600" />
      <p class="text-gray-600 dark:text-gray-400">没有找到匹配的课程包</p>
    </div>

    <!-- 课程包列表 -->
    <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <UCard
        v-for="(coursePack, index) in filteredCoursePacks"
        :key="coursePack.id"
        class="group cursor-pointer overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl"
        :style="{ animationDelay: `${index * 50}ms` }"
        @click="navigateTo(`/editor/course-packs/${coursePack.id}`)"
      >
        <!-- 封面图 -->
        <div
          v-if="coursePack.cover"
          class="relative mb-4 h-40 w-full overflow-hidden rounded-xl bg-gray-100"
        >
          <img
            :src="coursePack.cover"
            :alt="coursePack.title"
            class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>

        <!-- 默认封面 -->
        <div
          v-else
          class="relative mb-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500"
        >
          <div class="absolute inset-0 bg-black/10"></div>
          <span class="relative text-5xl">📚</span>
        </div>

        <!-- 内容 -->
        <div>
          <h3 class="mb-2 text-lg font-bold text-gray-900 line-clamp-1 dark:text-gray-100">
            {{ coursePack.title }}
          </h3>

          <p class="mb-4 text-sm text-gray-600 line-clamp-2 dark:text-gray-400">
            {{ coursePack.description || "暂无描述" }}
          </p>

          <!-- 元信息 -->
          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center gap-1 text-gray-600 dark:text-gray-400">
              <UIcon name="i-heroicons-book-open" class="h-4 w-4" />
              <span>{{ coursePack.courses?.length || 0 }} 个课程</span>
            </div>
            <div class="flex items-center gap-2">
              <UBadge
                :color="getShareLevelColor(coursePack.shareLevel)"
                variant="subtle"
              >
                {{ getShareLevelLabel(coursePack.shareLevel) }}
              </UBadge>
              <UBadge
                v-if="coursePack.isFree"
                color="green"
                variant="subtle"
              >
                免费
              </UBadge>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <template #footer>
          <div class="flex items-center justify-between">
            <UButton
              icon="i-heroicons-pencil"
              size="sm"
              variant="ghost"
              class="transition-transform hover:scale-110"
              @click.stop="navigateTo(`/editor/course-packs/${coursePack.id}`)"
            >
              编辑
            </UButton>

            <UButton
              icon="i-heroicons-trash"
              size="sm"
              color="red"
              variant="ghost"
              class="transition-transform hover:scale-110"
              @click.stop="handleDelete(coursePack)"
            >
              删除
            </UButton>
          </div>
        </template>
      </UCard>
    </div>

    <!-- 删除确认对话框 -->
    <UModal v-model="deleteModalOpen">
      <UCard>
        <template #header>
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <UIcon name="i-heroicons-exclamation-triangle" class="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 class="text-lg font-semibold">确认删除</h3>
          </div>
        </template>

        <div class="space-y-3">
          <p class="text-sm text-gray-700 dark:text-gray-300">
            确定要删除课程包 <strong class="font-semibold text-gray-900 dark:text-gray-100">{{ deletingCoursePack?.title }}</strong> 吗？
          </p>
          <div class="rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
            <p class="text-sm text-red-700 dark:text-red-400">
              ⚠️ 此操作将删除该课程包下的所有课程和语句，且无法恢复！
            </p>
          </div>
        </div>

        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              color="gray"
              variant="ghost"
              @click="deleteModalOpen = false"
            >
              取消
            </UButton>
            <UButton
              color="red"
              :loading="isDeleting"
              @click="confirmDelete"
            >
              确认删除
            </UButton>
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { navigateTo } from "#app";
import { toast } from "vue-sonner";

import type { CoursePack } from "~/api/course-editor";
import { useCourseEditorStore } from "~/store/courseEditor";

const courseEditorStore = useCourseEditorStore();
const searchQuery = ref("");
const deleteModalOpen = ref(false);
const deletingCoursePack = ref<CoursePack | null>(null);
const isDeleting = ref(false);

// 过滤课程包
const filteredCoursePacks = computed(() => {
  if (!searchQuery.value) {
    return courseEditorStore.myCoursePacks;
  }

  const query = searchQuery.value.toLowerCase();
  return courseEditorStore.myCoursePacks.filter((pack) => {
    return (
      pack.title.toLowerCase().includes(query) ||
      pack.description?.toLowerCase().includes(query)
    );
  });
});

// 获取共享级别标签
function getShareLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    public: "公开",
    private: "私有",
    founder_only: "创始会员",
  };
  return labels[level] || level;
}

// 获取共享级别颜色
function getShareLevelColor(level: string): string {
  const colors: Record<string, string> = {
    public: "blue",
    private: "gray",
    founder_only: "purple",
  };
  return colors[level] || "gray";
}

// 处理删除
function handleDelete(coursePack: CoursePack) {
  deletingCoursePack.value = coursePack;
  deleteModalOpen.value = true;
}

// 确认删除
async function confirmDelete() {
  if (!deletingCoursePack.value) return;

  isDeleting.value = true;
  try {
    await courseEditorStore.deleteCoursePack(deletingCoursePack.value.id);
    toast.success("课程包已删除");
    deleteModalOpen.value = false;
    deletingCoursePack.value = null;
  } catch (error: any) {
    toast.error(error.message || "删除失败");
  } finally {
    isDeleting.value = false;
  }
}

// 加载数据
onMounted(async () => {
  try {
    await courseEditorStore.fetchMyCoursePacks();
  } catch (error: any) {
    toast.error(error.message || "加载课程包列表失败");
  }
});
</script>

<script lang="ts">
export default {
  layout: "editor",
  middleware: ["editor-auth"],
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
