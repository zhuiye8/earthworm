<template>
  <UCard>
    <div class="flex items-start justify-between">
      <!-- 左侧：课程信息 -->
      <div class="flex-1">
        <div class="mb-2 flex items-center gap-2">
          <span class="text-sm text-gray-500">#{{ index + 1 }}</span>
          <h3 class="text-lg font-semibold">{{ course.title }}</h3>
        </div>

        <p v-if="course.description" class="mb-3 text-sm text-gray-600">
          {{ course.description }}
        </p>

        <div class="mb-4 text-xs text-gray-500">
          {{ course.statements?.length || 0 }} 个语句
        </div>

        <!-- 语句列表（折叠式） -->
        <div v-if="!isExpanded" class="mb-2">
          <UButton
            size="sm"
            variant="ghost"
            @click="isExpanded = true"
          >
            查看语句 ({{ course.statements?.length || 0 }})
          </UButton>
        </div>

        <div v-else>
          <div class="mb-2 flex items-center justify-between">
            <span class="text-sm font-medium">语句列表</span>
            <div class="flex gap-2">
              <UButton
                size="sm"
                icon="i-heroicons-plus"
                @click="showAddStatementModal = true"
              >
                添加语句
              </UButton>
              <UButton
                size="sm"
                icon="i-heroicons-document-arrow-up"
                variant="outline"
                @click="showBatchImportModal = true"
              >
                批量导入
              </UButton>
              <UButton
                size="sm"
                variant="ghost"
                @click="isExpanded = false"
              >
                收起
              </UButton>
            </div>
          </div>

          <!-- 语句表格 -->
          <EditorStatementTable
            :statements="course.statements || []"
            :course-id="course.id"
            :course-pack-id="coursePackId"
          />
        </div>
      </div>

      <!-- 右侧：操作按钮 -->
      <div class="ml-4 flex gap-2">
        <UButton
          icon="i-heroicons-pencil"
          size="sm"
          variant="ghost"
          @click="$emit('edit', course)"
        />
        <UButton
          icon="i-heroicons-trash"
          size="sm"
          color="red"
          variant="ghost"
          @click="$emit('delete', course)"
        />
      </div>
    </div>

    <!-- 添加语句Modal -->
    <UModal v-model="showAddStatementModal">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">添加语句</h3>
        </template>

        <form @submit.prevent="handleAddStatement" class="space-y-4">
          <UFormGroup label="中文" required>
            <UInput v-model="statementForm.chinese" placeholder="你好" />
          </UFormGroup>
          <UFormGroup label="英文" required>
            <UInput v-model="statementForm.english" placeholder="Hello" />
          </UFormGroup>
          <UFormGroup label="拼音" required>
            <div class="flex gap-2">
              <UInput v-model="statementForm.soundmark" placeholder="nǐ hǎo" class="flex-1" />
              <UButton
                type="button"
                icon="i-heroicons-sparkles"
                variant="outline"
                @click="generatePinyin"
              >
                生成
              </UButton>
            </div>
          </UFormGroup>

          <div class="flex justify-end gap-2">
            <UButton type="button" color="gray" variant="ghost" @click="showAddStatementModal = false">
              取消
            </UButton>
            <UButton type="submit" :loading="isAddingStatement">
              添加
            </UButton>
          </div>
        </form>
      </UCard>
    </UModal>

    <!-- 批量导入Modal -->
    <EditorBatchImportModal
      v-model="showBatchImportModal"
      :course-id="course.id"
      :course-pack-id="coursePackId"
    />
  </UCard>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { toast } from "vue-sonner";

import type { Course } from "~/api/course-editor";
import * as courseEditorApi from "~/api/course-editor";
import * as toolsApi from "~/api/tools";
import { useCourseEditorStore } from "~/store/courseEditor";

const props = defineProps<{
  course: Course;
  coursePackId: string;
  index: number;
}>();

defineEmits<{
  edit: [course: Course];
  delete: [course: Course];
}>();

const courseEditorStore = useCourseEditorStore();
const isExpanded = ref(false);
const showAddStatementModal = ref(false);
const showBatchImportModal = ref(false);
const isAddingStatement = ref(false);

const statementForm = reactive({
  chinese: "",
  english: "",
  soundmark: "",
});

async function handleAddStatement() {
  if (!statementForm.chinese.trim() || !statementForm.english.trim() || !statementForm.soundmark.trim()) {
    toast.error("请填写完整信息");
    return;
  }

  isAddingStatement.value = true;
  try {
    await courseEditorApi.createStatement(props.coursePackId, props.course.id, {
      chinese: statementForm.chinese.trim(),
      english: statementForm.english.trim(),
      soundmark: statementForm.soundmark.trim(),
    });

    toast.success("语句添加成功");
    showAddStatementModal.value = false;

    // 重置表单
    statementForm.chinese = "";
    statementForm.english = "";
    statementForm.soundmark = "";

    // 刷新数据
    await courseEditorStore.loadCoursePackDetail(props.coursePackId);
  } catch (error: any) {
    toast.error(error.message || "添加失败");
  } finally {
    isAddingStatement.value = false;
  }
}

async function generatePinyin() {
  if (!statementForm.chinese.trim()) {
    toast.error("请先输入中文");
    return;
  }

  try {
    const pinyin = await toolsApi.generatePinyin(statementForm.chinese.trim());
    statementForm.soundmark = pinyin;
    toast.success("拼音生成成功");
  } catch (error: any) {
    toast.error(error.message || "拼音生成失败");
  }
}
</script>
