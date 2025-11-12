import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";

import { AuthGuard } from "../guards/auth.guard";
import { User, UserEntity } from "../user/user.decorators";
import { CourseEditorService } from "./course-editor.service";
import { BatchImportStatementsDto } from "./dto/batch-import-statements.dto";
import { CreateCoursePackDto } from "./dto/create-course-pack.dto";
import { CreateCourseDto } from "./dto/create-course.dto";
import { CreateStatementDto } from "./dto/create-statement.dto";
import { UpdateCoursePackDto } from "./dto/update-course-pack.dto";
import { UpdateCourseDto } from "./dto/update-course.dto";
import { CoursePackOwnerGuard } from "./guards/course-pack-owner.guard";

@Controller("admin/course-packs")
@UseGuards(AuthGuard) // 所有接口都需要登录
export class CourseEditorController {
  constructor(private readonly courseEditorService: CourseEditorService) {}

  // ==================== 课程包管理 ====================

  /**
   * 获取我的课程包列表
   */
  @Get()
  async getMyCoursePacks(@User() user: UserEntity) {
    return await this.courseEditorService.findMyCoursePacks(user.userId);
  }

  /**
   * 获取课程包详情
   */
  @Get(":coursePackId")
  @UseGuards(CoursePackOwnerGuard)
  async getCoursePackDetail(@Param("coursePackId") coursePackId: string) {
    return await this.courseEditorService.findCoursePackDetail(coursePackId);
  }

  /**
   * 创建新课程包
   */
  @Post()
  async createCoursePack(@User() user: UserEntity, @Body() dto: CreateCoursePackDto) {
    return await this.courseEditorService.createCoursePack(user.userId, dto);
  }

  /**
   * 更新课程包
   */
  @Patch(":coursePackId")
  @UseGuards(CoursePackOwnerGuard)
  async updateCoursePack(@Param("coursePackId") coursePackId: string, @Body() dto: UpdateCoursePackDto) {
    return await this.courseEditorService.updateCoursePack(coursePackId, dto);
  }

  /**
   * 删除课程包
   */
  @Delete(":coursePackId")
  @UseGuards(CoursePackOwnerGuard)
  async deleteCoursePack(@Param("coursePackId") coursePackId: string) {
    return await this.courseEditorService.deleteCoursePack(coursePackId);
  }

  // ==================== 课程管理 ====================

  /**
   * 在课程包中添加新课程
   */
  @Post(":coursePackId/courses")
  @UseGuards(CoursePackOwnerGuard)
  async createCourse(@Param("coursePackId") coursePackId: string, @Body() dto: CreateCourseDto) {
    return await this.courseEditorService.createCourse(coursePackId, dto);
  }

  /**
   * 获取课程详情
   */
  @Get(":coursePackId/courses/:courseId")
  @UseGuards(CoursePackOwnerGuard)
  async getCourseDetail(@Param("courseId") courseId: string) {
    return await this.courseEditorService.findCourseDetail(courseId);
  }

  /**
   * 更新课程
   */
  @Patch(":coursePackId/courses/:courseId")
  @UseGuards(CoursePackOwnerGuard)
  async updateCourse(@Param("courseId") courseId: string, @Body() dto: UpdateCourseDto) {
    return await this.courseEditorService.updateCourse(courseId, dto);
  }

  /**
   * 删除课程
   */
  @Delete(":coursePackId/courses/:courseId")
  @UseGuards(CoursePackOwnerGuard)
  async deleteCourse(@Param("courseId") courseId: string) {
    return await this.courseEditorService.deleteCourse(courseId);
  }

  /**
   * 调整课程顺序
   */
  @Patch(":coursePackId/courses-order")
  @UseGuards(CoursePackOwnerGuard)
  async reorderCourses(@Param("coursePackId") coursePackId: string, @Body() body: { courseIds: string[] }) {
    return await this.courseEditorService.reorderCourses(coursePackId, body.courseIds);
  }

  // ==================== 语句管理 ====================

  /**
   * 添加单条语句
   */
  @Post(":coursePackId/courses/:courseId/statements")
  @UseGuards(CoursePackOwnerGuard)
  async createStatement(@Param("courseId") courseId: string, @Body() dto: CreateStatementDto) {
    return await this.courseEditorService.createStatement(courseId, dto);
  }

  /**
   * 批量导入语句
   */
  @Post(":coursePackId/courses/:courseId/statements/batch")
  @UseGuards(CoursePackOwnerGuard)
  async batchImportStatements(@Param("courseId") courseId: string, @Body() dto: BatchImportStatementsDto) {
    return await this.courseEditorService.batchImportStatements(courseId, dto);
  }

  /**
   * 更新语句
   */
  @Patch(":coursePackId/courses/:courseId/statements/:statementId")
  @UseGuards(CoursePackOwnerGuard)
  async updateStatement(@Param("statementId") statementId: string, @Body() dto: Partial<CreateStatementDto>) {
    return await this.courseEditorService.updateStatement(statementId, dto);
  }

  /**
   * 删除语句
   */
  @Delete(":coursePackId/courses/:courseId/statements/:statementId")
  @UseGuards(CoursePackOwnerGuard)
  async deleteStatement(@Param("statementId") statementId: string) {
    return await this.courseEditorService.deleteStatement(statementId);
  }

  /**
   * 调整语句顺序
   */
  @Patch(":coursePackId/courses/:courseId/statements-order")
  @UseGuards(CoursePackOwnerGuard)
  async reorderStatements(@Param("courseId") courseId: string, @Body() body: { statementIds: string[] }) {
    return await this.courseEditorService.reorderStatements(courseId, body.statementIds);
  }
}
