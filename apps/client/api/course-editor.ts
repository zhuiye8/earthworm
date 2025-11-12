import { getHttp } from "./http";

// ==================== 类型定义 ====================

export interface CoursePack {
  id: string;
  title: string;
  description: string;
  cover: string;
  shareLevel: string;
  isFree: boolean;
  creatorId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  courses?: Course[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  video: string;
  coursePackId: string;
  order: number;
  learningContent?: string;
  statements?: Statement[];
}

export interface Statement {
  id: string;
  chinese: string;
  english: string;
  soundmark: string;
  courseId: string;
  order: number;
}

export interface CreateCoursePackDto {
  title: string;
  description?: string;
  cover?: string;
  shareLevel?: string;
  isFree?: boolean;
}

export interface CreateCourseDto {
  title: string;
  description?: string;
  video?: string;
  learningContent?: string;
}

export interface CreateStatementDto {
  chinese: string;
  english: string;
  soundmark: string;
}

// ==================== 课程包API ====================

/**
 * 获取我的课程包列表
 */
export async function fetchMyCoursePacks(): Promise<CoursePack[]> {
  const http = getHttp();
  return await http("/admin/course-packs");
}

/**
 * 获取课程包详情（含所有课程和语句）
 */
export async function fetchCoursePackDetail(coursePackId: string): Promise<CoursePack> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}`);
}

/**
 * 创建新课程包
 */
export async function createCoursePack(data: CreateCoursePackDto): Promise<{ id: string }> {
  const http = getHttp();
  return await http("/admin/course-packs", {
    method: "POST",
    body: data,
  });
}

/**
 * 更新课程包
 */
export async function updateCoursePack(
  coursePackId: string,
  data: Partial<CreateCoursePackDto>,
): Promise<{ id: string }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}`, {
    method: "PATCH",
    body: data,
  });
}

/**
 * 删除课程包
 */
export async function deleteCoursePack(coursePackId: string): Promise<{ success: boolean }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}`, {
    method: "DELETE",
  });
}

// ==================== 课程API ====================

/**
 * 在课程包中添加新课程
 */
export async function createCourse(
  coursePackId: string,
  data: CreateCourseDto,
): Promise<{ id: string }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses`, {
    method: "POST",
    body: data,
  });
}

/**
 * 获取课程详情
 */
export async function fetchCourseDetail(
  coursePackId: string,
  courseId: string,
): Promise<Course> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses/${courseId}`);
}

/**
 * 更新课程
 */
export async function updateCourse(
  coursePackId: string,
  courseId: string,
  data: Partial<CreateCourseDto>,
): Promise<{ id: string }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses/${courseId}`, {
    method: "PATCH",
    body: data,
  });
}

/**
 * 删除课程
 */
export async function deleteCourse(
  coursePackId: string,
  courseId: string,
): Promise<{ success: boolean }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses/${courseId}`, {
    method: "DELETE",
  });
}

/**
 * 调整课程顺序
 */
export async function reorderCourses(
  coursePackId: string,
  courseIds: string[],
): Promise<{ success: boolean }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses-order`, {
    method: "PATCH",
    body: { courseIds },
  });
}

// ==================== 语句API ====================

/**
 * 添加单条语句
 */
export async function createStatement(
  coursePackId: string,
  courseId: string,
  data: CreateStatementDto,
): Promise<{ id: string }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses/${courseId}/statements`, {
    method: "POST",
    body: data,
  });
}

/**
 * 批量导入语句
 */
export async function batchImportStatements(
  coursePackId: string,
  courseId: string,
  statements: CreateStatementDto[],
): Promise<{ count: number }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses/${courseId}/statements/batch`, {
    method: "POST",
    body: { statements },
  });
}

/**
 * 更新语句
 */
export async function updateStatement(
  coursePackId: string,
  courseId: string,
  statementId: string,
  data: Partial<CreateStatementDto>,
): Promise<{ id: string }> {
  const http = getHttp();
  return await http(
    `/admin/course-packs/${coursePackId}/courses/${courseId}/statements/${statementId}`,
    {
      method: "PATCH",
      body: data,
    },
  );
}

/**
 * 删除语句
 */
export async function deleteStatement(
  coursePackId: string,
  courseId: string,
  statementId: string,
): Promise<{ success: boolean }> {
  const http = getHttp();
  return await http(
    `/admin/course-packs/${coursePackId}/courses/${courseId}/statements/${statementId}`,
    {
      method: "DELETE",
    },
  );
}

/**
 * 调整语句顺序
 */
export async function reorderStatements(
  coursePackId: string,
  courseId: string,
  statementIds: string[],
): Promise<{ success: boolean }> {
  const http = getHttp();
  return await http(`/admin/course-packs/${coursePackId}/courses/${courseId}/statements-order`, {
    method: "PATCH",
    body: { statementIds },
  });
}
