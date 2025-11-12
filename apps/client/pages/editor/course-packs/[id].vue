<template>
  <div class="animate-fade-in">
    <!-- 加载状态 -->
    <div v-if="courseEditorStore.isLoading" class="flex items-center justify-center py-20">
      <div class="text-center">
        <div class="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
        <div class="text-gray-600 dark:text-gray-400">加载中...</div>
      </div>
    </div>

    <!-- 主内容 -->
    <div v-else-if="coursePack">
      <!-- 页头 -->
      <div class="mb-8">
        <UButton
          icon="i-heroicons-arrow-left"
          variant="ghost"
          class="mb-6 transition-transform hover:-translate-x-1"
          @click="navigateTo('/editor/course-packs')"
        >
          返回列表
        </UButton>

        <div class="flex items-center gap-4">
          <div class="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg">
            <UIcon name="i-heroicons-book-open" class="h-7 w-7" />
          </div>
          <div>
            <h1 class="text-3xl font-bold text-gray-900 dark:text-gray-100">编辑课程包</h1>
            <p class="mt-1 text-gray-600 dark:text-gray-400">管理课程包信息和课程内容</p>
          </div>
        </div>
      </div>

      <!-- 课程包信息卡片 -->
      <UCard class="mb-8 shadow-xl">
        <template #header>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <UIcon name="i-heroicons-information-circle" class="h-6 w-6 text-primary-500" />
              <h2 class="text-xl font-bold">课程包信息</h2>
            </div>
            <UButton
              v-if="!isEditingInfo"
              icon="i-heroicons-pencil"
              size="sm"
              variant="ghost"
              class="transition-transform hover:scale-110"
              @click="startEditInfo"
            >
              编辑
            </UButton>
          </div>
        </template>

        <!-- 查看模式 -->
        <div v-if="!isEditingInfo" class="space-y-4">
          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-2">
              <div class="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                <UIcon name="i-heroicons-document-text" class="h-4 w-4" />
                标题
              </div>
              <div class="text-lg font-semibold text-gray-900 dark:text-gray-100">{{ coursePack.title }}</div>
            </div>

            <div class="space-y-2">
              <div class="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                <UIcon name="i-heroicons-bars-3-bottom-left" class="h-4 w-4" />
                描述
              </div>
              <div class="text-gray-700 dark:text-gray-300">{{ coursePack.description || "暂无描述" }}</div>
            </div>
          </div>

          <div class="flex gap-6 border-t pt-4 dark:border-gray-700">
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-globe-alt" class="h-4 w-4 text-gray-500" />
              <span class="text-sm text-gray-600 dark:text-gray-400">共享级别：</span>
              <UBadge :color="coursePack.shareLevel === 'public' ? 'blue' : 'gray'" variant="subtle">
                {{ getShareLevelLabel(coursePack.shareLevel) }}
              </UBadge>
            </div>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-lock-open" class="h-4 w-4 text-gray-500" />
              <span class="text-sm text-gray-600 dark:text-gray-400">访问权限：</span>
              <UBadge :color="coursePack.isFree ? 'green' : 'orange'" variant="subtle">
                {{ coursePack.isFree ? "免费" : "付费" }}
              </UBadge>
            </div>
          </div>
        </div>

        <!-- 编辑模式 -->
        <form v-else @submit.prevent="saveInfo" class="space-y-6">
          <UFormGroup label="标题" required>
            <UInput v-model="editForm.title" size="xl" class="shadow-sm" />
          </UFormGroup>
          <UFormGroup label="描述">
            <UTextarea v-model="editForm.description" :rows="4" class="shadow-sm" />
          </UFormGroup>
          <UFormGroup label="封面URL">
            <UInput v-model="editForm.cover" size="lg" class="shadow-sm" />
          </UFormGroup>
          <div class="grid gap-6 md:grid-cols-2">
            <UFormGroup label="共享级别">
              <USelect
                v-model="editForm.shareLevel"
                :options="[
                  { label: '私有（仅自己可见）', value: 'private' },
                  { label: '公开（所有人可见）', value: 'public' },
                  { label: '创始会员专享', value: 'founder_only' },
                ]"
                size="lg"
                class="shadow-sm"
              />
            </UFormGroup>
            <UFormGroup label="访问权限">
              <div class="flex h-full items-center rounded-lg border border-gray-200 bg-gray-50 px-4 dark:border-gray-700 dark:bg-gray-800">
                <UCheckbox v-model="editForm.isFree" label="免费访问" />
              </div>
            </UFormGroup>
          </div>

          <div class="flex justify-end gap-3 border-t pt-4 dark:border-gray-700">
            <UButton type="button" color="gray" variant="ghost" size="lg" @click="cancelEditInfo">
              取消
            </UButton>
            <UButton type="submit" :loading="isSavingInfo" size="lg" class="shadow-lg">
              保存修改
            </UButton>
          </div>
        </form>
      </UCard>

      <!-- 课程列表 -->
      <UCard class="shadow-xl">
        <template #header>
          <div class="flex items-center justify-between">
            <div>
              <div class="flex items-center gap-3">
                <UIcon name="i-heroicons-academic-cap" class="h-6 w-6 text-primary-500" />
                <h2 class="text-xl font-bold">课程列表</h2>
              </div>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">共 {{ courses.length }} 个课程</p>
            </div>
            <UButton
              icon="i-heroicons-plus"
              size="lg"
              class="shadow-lg transition-transform hover:scale-105"
              @click="showAddCourseModal = true"
            >
              添加课程
            </UButton>
          </div>
        </template>

        <!-- 空状态 -->
        <div
          v-if="courses.length === 0"
          class="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 py-16 dark:border-gray-600"
        >
          <div class="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30">
            <UIcon name="i-heroicons-academic-cap" class="h-10 w-10 text-primary-600 dark:text-primary-400" />
          </div>
          <p class="mb-6 text-gray-600 dark:text-gray-400">还没有课程</p>
          <UButton
            icon="i-heroicons-plus"
            size="lg"
            class="shadow-lg"
            @click="showAddCourseModal = true"
          >
            添加第一个课程
          </UButton>
        </div>

        <!-- 课程列表 -->
        <div v-else class="space-y-4">
          <EditorCourseItem
            v-for="(course, index) in courses"
            :key="course.id"
            :course="course"
            :course-pack-id="coursePack.id"
            :index="index"
            @edit="editCourse"
            @delete="deleteCourse"
          />
        </div>
      </UCard>
    </div>

    <!-- 添加课程Modal -->
    <UModal v-model="showAddCourseModal">
      <UCard>
        <template #header>
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 text-white">
              <UIcon name="i-heroicons-plus" class="h-5 w-5" />
            </div>
            <h3 class="text-lg font-semibold">添加课程</h3>
          </div>
        </template>

        <form @submit.prevent="handleAddCourse" class="space-y-6">
          <UFormGroup label="课程标题" required>
            <UInput v-model="courseForm.title" placeholder="例如：第1课" size="xl" class="shadow-sm" />
          </UFormGroup>
          <UFormGroup label="课程描述">
            <UTextarea v-model="courseForm.description" placeholder="简要描述这个课程的内容..." :rows="4" class="shadow-sm" />
          </UFormGroup>
          <UFormGroup label="视频链接">
            <UInput v-model="courseForm.video" placeholder="https://..." size="lg" class="shadow-sm" />
          </UFormGroup>

          <div class="flex justify-end gap-3 border-t pt-4 dark:border-gray-700">
            <UButton type="button" color="gray" variant="ghost" size="lg" @click="showAddCourseModal = false">
              取消
            </UButton>
            <UButton type="submit" :loading="isAddingCourse" size="lg" class="shadow-lg">
              添加课程
            </UButton>
          </div>
        </form>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { navigateTo, useRoute } from "#app";
import { toast } from "vue-sonner";

import type { Course } from "~/api/course-editor";
import { useCourseEditorStore } from "~/store/courseEditor";

const route = useRoute();
const courseEditorStore = useCourseEditorStore();
const coursePackId = route.params.id as string;

const coursePack = computed(() => courseEditorStore.currentEditingPack);
const courses = computed(() => coursePack.value?.courses || []);

// 编辑课程包信息
const isEditingInfo = ref(false);
const isSavingInfo = ref(false);
const editForm = reactive({
  title: "",
  description: "",
  cover: "",
  shareLevel: "private",
  isFree: true,
});

function startEditInfo() {
  if (!coursePack.value) return;
  editForm.title = coursePack.value.title;
  editForm.description = coursePack.value.description;
  editForm.cover = coursePack.value.cover;
  editForm.shareLevel = coursePack.value.shareLevel;
  editForm.isFree = coursePack.value.isFree;
  isEditingInfo.value = true;
}

function cancelEditInfo() {
  isEditingInfo.value = false;
}

async function saveInfo() {
  if (!editForm.title.trim()) {
    toast.error("标题不能为空");
    return;
  }

  isSavingInfo.value = true;
  try {
    await courseEditorStore.updateCoursePack(coursePackId, {
      title: editForm.title.trim(),
      description: editForm.description.trim() || undefined,
      cover: editForm.cover.trim() || undefined,
      shareLevel: editForm.shareLevel,
      isFree: editForm.isFree,
    });
    toast.success("保存成功");
    isEditingInfo.value = false;
  } catch (error: any) {
    toast.error(error.message || "保存失败");
  } finally {
    isSavingInfo.value = false;
  }
}

// 添加课程
const showAddCourseModal = ref(false);
const isAddingCourse = ref(false);
const courseForm = reactive({
  title: "",
  description: "",
  video: "",
});

async function handleAddCourse() {
  if (!courseForm.title.trim()) {
    toast.error("课程标题不能为空");
    return;
  }

  isAddingCourse.value = true;
  try {
    await courseEditorStore.addCourse(coursePackId, {
      title: courseForm.title.trim(),
      description: courseForm.description.trim() || undefined,
      video: courseForm.video.trim() || undefined,
    });

    toast.success("课程添加成功");
    showAddCourseModal.value = false;

    // 重置表单
    courseForm.title = "";
    courseForm.description = "";
    courseForm.video = "";
  } catch (error: any) {
    toast.error(error.message || "添加失败");
  } finally {
    isAddingCourse.value = false;
  }
}

function editCourse(course: Course) {
  // TODO: 实现编辑课程功能
  toast.info("编辑课程功能即将推出");
}

async function deleteCourse(course: Course) {
  if (!confirm(`确定要删除课程"${course.title}"吗？`)) {
    return;
  }

  try {
    await courseEditorStore.deleteCourse(coursePackId, course.id);
    toast.success("课程已删除");
  } catch (error: any) {
    toast.error(error.message || "删除失败");
  }
}

function getShareLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    public: "公开",
    private: "私有",
    founder_only: "创始会员",
  };
  return labels[level] || level;
}

// 加载数据
onMounted(async () => {
  try {
    await courseEditorStore.loadCoursePackDetail(coursePackId);
  } catch (error: any) {
    toast.error(error.message || "加载失败");
    navigateTo("/editor/course-packs");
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
