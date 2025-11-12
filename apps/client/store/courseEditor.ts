import { defineStore } from "pinia";
import { ref } from "vue";

import type { Course, CoursePack } from "~/api/course-editor";
import * as courseEditorApi from "~/api/course-editor";

export const useCourseEditorStore = defineStore("courseEditor", () => {
  // ==================== State ====================
  const myCoursePacks = ref<CoursePack[]>([]);
  const currentEditingPack = ref<CoursePack | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // ==================== Actions ====================

  /**
   * 获取我的课程包列表
   */
  async function fetchMyCoursePacks() {
    isLoading.value = true;
    error.value = null;
    try {
      myCoursePacks.value = await courseEditorApi.fetchMyCoursePacks();
    } catch (e: any) {
      error.value = e.message || "获取课程包列表失败";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 加载课程包详情
   */
  async function loadCoursePackDetail(coursePackId: string) {
    isLoading.value = true;
    error.value = null;
    try {
      currentEditingPack.value = await courseEditorApi.fetchCoursePackDetail(coursePackId);
      return currentEditingPack.value;
    } catch (e: any) {
      error.value = e.message || "获取课程包详情失败";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 创建新课程包
   */
  async function createCoursePack(data: courseEditorApi.CreateCoursePackDto) {
    isLoading.value = true;
    error.value = null;
    try {
      const result = await courseEditorApi.createCoursePack(data);
      await fetchMyCoursePacks(); // 刷新列表
      return result;
    } catch (e: any) {
      error.value = e.message || "创建课程包失败";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 更新课程包
   */
  async function updateCoursePack(
    coursePackId: string,
    data: Partial<courseEditorApi.CreateCoursePackDto>,
  ) {
    isLoading.value = true;
    error.value = null;
    try {
      const result = await courseEditorApi.updateCoursePack(coursePackId, data);

      // 更新当前编辑的课程包
      if (currentEditingPack.value && currentEditingPack.value.id === coursePackId) {
        Object.assign(currentEditingPack.value, data);
      }

      // 更新列表中的课程包
      const index = myCoursePacks.value.findIndex((p) => p.id === coursePackId);
      if (index !== -1) {
        Object.assign(myCoursePacks.value[index], data);
      }

      return result;
    } catch (e: any) {
      error.value = e.message || "更新课程包失败";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 删除课程包
   */
  async function deleteCoursePack(coursePackId: string) {
    isLoading.value = true;
    error.value = null;
    try {
      await courseEditorApi.deleteCoursePack(coursePackId);

      // 从列表中移除
      myCoursePacks.value = myCoursePacks.value.filter((p) => p.id !== coursePackId);

      // 清空当前编辑的课程包
      if (currentEditingPack.value?.id === coursePackId) {
        currentEditingPack.value = null;
      }
    } catch (e: any) {
      error.value = e.message || "删除课程包失败";
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 添加课程到课程包
   */
  async function addCourse(coursePackId: string, data: courseEditorApi.CreateCourseDto) {
    try {
      const result = await courseEditorApi.createCourse(coursePackId, data);

      // 刷新课程包详情
      if (currentEditingPack.value?.id === coursePackId) {
        await loadCoursePackDetail(coursePackId);
      }

      return result;
    } catch (e: any) {
      error.value = e.message || "添加课程失败";
      throw e;
    }
  }

  /**
   * 更新课程
   */
  async function updateCourse(
    coursePackId: string,
    courseId: string,
    data: Partial<courseEditorApi.CreateCourseDto>,
  ) {
    try {
      const result = await courseEditorApi.updateCourse(coursePackId, courseId, data);

      // 更新当前编辑课程包中的课程
      if (currentEditingPack.value?.id === coursePackId && currentEditingPack.value.courses) {
        const course = currentEditingPack.value.courses.find((c) => c.id === courseId);
        if (course) {
          Object.assign(course, data);
        }
      }

      return result;
    } catch (e: any) {
      error.value = e.message || "更新课程失败";
      throw e;
    }
  }

  /**
   * 删除课程
   */
  async function deleteCourse(coursePackId: string, courseId: string) {
    try {
      await courseEditorApi.deleteCourse(coursePackId, courseId);

      // 从当前编辑课程包中移除
      if (currentEditingPack.value?.id === coursePackId && currentEditingPack.value.courses) {
        currentEditingPack.value.courses = currentEditingPack.value.courses.filter(
          (c) => c.id !== courseId,
        );
      }
    } catch (e: any) {
      error.value = e.message || "删除课程失败";
      throw e;
    }
  }

  /**
   * 批量导入语句
   */
  async function batchImportStatements(
    coursePackId: string,
    courseId: string,
    statements: courseEditorApi.CreateStatementDto[],
  ) {
    try {
      const result = await courseEditorApi.batchImportStatements(
        coursePackId,
        courseId,
        statements,
      );

      // 刷新课程包详情以获取新的语句
      if (currentEditingPack.value?.id === coursePackId) {
        await loadCoursePackDetail(coursePackId);
      }

      return result;
    } catch (e: any) {
      error.value = e.message || "批量导入语句失败";
      throw e;
    }
  }

  return {
    // State
    myCoursePacks,
    currentEditingPack,
    isLoading,
    error,

    // Actions
    fetchMyCoursePacks,
    loadCoursePackDetail,
    createCoursePack,
    updateCoursePack,
    deleteCoursePack,
    addCourse,
    updateCourse,
    deleteCourse,
    batchImportStatements,
  };
});
