import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { and, asc, desc, eq } from "drizzle-orm";

import { course, coursePack, statement } from "@earthworm/schema";
import { DB, DbType } from "../global/providers/db.provider";
import { BatchImportStatementsDto } from "./dto/batch-import-statements.dto";
import { CreateCoursePackDto } from "./dto/create-course-pack.dto";
import { CreateCourseDto } from "./dto/create-course.dto";
import { CreateStatementDto } from "./dto/create-statement.dto";
import { UpdateCoursePackDto } from "./dto/update-course-pack.dto";
import { UpdateCourseDto } from "./dto/update-course.dto";

@Injectable()
export class CourseEditorService {
  private readonly logger = new Logger(CourseEditorService.name);

  constructor(@Inject(DB) private db: DbType) {}

  // ==================== 课程包管理 ====================

  /**
   * 获取用户创建的所有课程包
   */
  async findMyCoursePacks(userId: string) {
    return await this.db.query.coursePack.findMany({
      where: eq(coursePack.creatorId, userId),
      orderBy: [desc(coursePack.updatedAt), asc(coursePack.order)],
    });
  }

  /**
   * 获取单个课程包详情（含所有课程和语句）
   */
  async findCoursePackDetail(coursePackId: string) {
    const pack = await this.db.query.coursePack.findFirst({
      where: eq(coursePack.id, coursePackId),
      with: {
        courses: {
          orderBy: [asc(course.order)],
          with: {
            statements: {
              orderBy: [asc(statement.order)],
            },
          },
        },
      },
    });

    if (!pack) {
      throw new NotFoundException("课程包不存在");
    }

    return pack;
  }

  /**
   * 创建新课程包
   */
  async createCoursePack(userId: string, dto: CreateCoursePackDto) {
    // 计算新课程包的顺序号
    const maxOrderPack = await this.db.query.coursePack.findFirst({
      where: eq(coursePack.creatorId, userId),
      orderBy: [desc(coursePack.order)],
    });

    const newOrder = (maxOrderPack?.order || 0) + 1;

    const [newPack] = await this.db
      .insert(coursePack)
      .values({
        title: dto.title,
        description: dto.description || "",
        cover: dto.cover || "",
        shareLevel: dto.shareLevel || "private",
        isFree: dto.isFree ?? true,
        creatorId: userId,
        order: newOrder,
      })
      .returning({ id: coursePack.id });

    this.logger.log(`创建课程包: ${newPack.id}, 标题: ${dto.title}, 创建者: ${userId}`);

    return newPack;
  }

  /**
   * 更新课程包信息
   */
  async updateCoursePack(coursePackId: string, dto: UpdateCoursePackDto) {
    const [updated] = await this.db
      .update(coursePack)
      .set({
        ...dto,
        updatedAt: new Date(),
      })
      .where(eq(coursePack.id, coursePackId))
      .returning({ id: coursePack.id });

    if (!updated) {
      throw new NotFoundException("课程包不存在");
    }

    this.logger.log(`更新课程包: ${coursePackId}`);

    return updated;
  }

  /**
   * 删除课程包（级联删除所有课程和语句）
   */
  async deleteCoursePack(coursePackId: string) {
    // 事务处理：先删除语句，再删除课程，最后删除课程包
    await this.db.transaction(async (tx) => {
      // 获取所有课程
      const courses = await tx.query.course.findMany({
        where: eq(course.coursePackId, coursePackId),
      });

      // 删除所有语句
      for (const c of courses) {
        await tx.delete(statement).where(eq(statement.courseId, c.id));
      }

      // 删除所有课程
      await tx.delete(course).where(eq(course.coursePackId, coursePackId));

      // 删除课程包
      await tx.delete(coursePack).where(eq(coursePack.id, coursePackId));
    });

    this.logger.log(`删除课程包: ${coursePackId}`);

    return { success: true };
  }

  // ==================== 课程管理 ====================

  /**
   * 在课程包中添加新课程
   */
  async createCourse(coursePackId: string, dto: CreateCourseDto) {
    // 计算新课程的顺序号
    const maxOrderCourse = await this.db.query.course.findFirst({
      where: eq(course.coursePackId, coursePackId),
      orderBy: [desc(course.order)],
    });

    const newOrder = (maxOrderCourse?.order || 0) + 1;

    const [newCourse] = await this.db
      .insert(course)
      .values({
        coursePackId,
        title: dto.title,
        description: dto.description || "",
        video: dto.video || "",
        order: newOrder,
      })
      .returning({ id: course.id });

    this.logger.log(`创建课程: ${newCourse.id}, 标题: ${dto.title}, 课程包: ${coursePackId}`);

    return newCourse;
  }

  /**
   * 获取课程详情（含所有语句）
   */
  async findCourseDetail(courseId: string) {
    const courseData = await this.db.query.course.findFirst({
      where: eq(course.id, courseId),
      with: {
        statements: {
          orderBy: [asc(statement.order)],
        },
      },
    });

    if (!courseData) {
      throw new NotFoundException("课程不存在");
    }

    return courseData;
  }

  /**
   * 更新课程信息
   */
  async updateCourse(courseId: string, dto: UpdateCourseDto) {
    const [updated] = await this.db
      .update(course)
      .set(dto)
      .where(eq(course.id, courseId))
      .returning({ id: course.id });

    if (!updated) {
      throw new NotFoundException("课程不存在");
    }

    this.logger.log(`更新课程: ${courseId}`);

    return updated;
  }

  /**
   * 删除课程（级联删除所有语句）
   */
  async deleteCourse(courseId: string) {
    await this.db.transaction(async (tx) => {
      // 删除所有语句
      await tx.delete(statement).where(eq(statement.courseId, courseId));

      // 删除课程
      await tx.delete(course).where(eq(course.id, courseId));
    });

    this.logger.log(`删除课程: ${courseId}`);

    return { success: true };
  }

  /**
   * 调整课程顺序
   */
  async reorderCourses(coursePackId: string, courseIds: string[]) {
    await this.db.transaction(async (tx) => {
      for (let i = 0; i < courseIds.length; i++) {
        await tx
          .update(course)
          .set({ order: i + 1 })
          .where(and(eq(course.id, courseIds[i]), eq(course.coursePackId, coursePackId)));
      }
    });

    this.logger.log(`调整课程顺序: 课程包=${coursePackId}, 数量=${courseIds.length}`);

    return { success: true };
  }

  // ==================== 语句管理 ====================

  /**
   * 添加单条语句
   */
  async createStatement(courseId: string, dto: CreateStatementDto) {
    // 计算新语句的顺序号
    const maxOrderStmt = await this.db.query.statement.findFirst({
      where: eq(statement.courseId, courseId),
      orderBy: [desc(statement.order)],
    });

    const newOrder = (maxOrderStmt?.order || 0) + 1;

    const [newStmt] = await this.db
      .insert(statement)
      .values({
        courseId,
        chinese: dto.chinese,
        english: dto.english,
        soundmark: dto.soundmark,
        order: newOrder,
      })
      .returning({ id: statement.id });

    this.logger.log(`创建语句: ${newStmt.id}, 课程: ${courseId}`);

    return newStmt;
  }

  /**
   * 批量导入语句（JSON格式）
   */
  async batchImportStatements(courseId: string, dto: BatchImportStatementsDto) {
    if (dto.statements.length === 0) {
      throw new BadRequestException("语句列表不能为空");
    }

    // 获取当前最大顺序号
    const maxOrderStmt = await this.db.query.statement.findFirst({
      where: eq(statement.courseId, courseId),
      orderBy: [desc(statement.order)],
    });

    let order = (maxOrderStmt?.order || 0) + 1;

    // 批量插入
    const insertData = dto.statements.map((stmt) => ({
      courseId,
      chinese: stmt.chinese,
      english: stmt.english,
      soundmark: stmt.soundmark,
      order: order++,
    }));

    await this.db.insert(statement).values(insertData);

    this.logger.log(`批量导入语句: 课程=${courseId}, 数量=${dto.statements.length}`);

    return { count: dto.statements.length };
  }

  /**
   * 更新语句
   */
  async updateStatement(statementId: string, dto: Partial<CreateStatementDto>) {
    const [updated] = await this.db
      .update(statement)
      .set(dto)
      .where(eq(statement.id, statementId))
      .returning({ id: statement.id });

    if (!updated) {
      throw new NotFoundException("语句不存在");
    }

    this.logger.log(`更新语句: ${statementId}`);

    return updated;
  }

  /**
   * 删除语句
   */
  async deleteStatement(statementId: string) {
    const [deleted] = await this.db
      .delete(statement)
      .where(eq(statement.id, statementId))
      .returning({ id: statement.id });

    if (!deleted) {
      throw new NotFoundException("语句不存在");
    }

    this.logger.log(`删除语句: ${statementId}`);

    return { success: true };
  }

  /**
   * 调整语句顺序
   */
  async reorderStatements(courseId: string, statementIds: string[]) {
    await this.db.transaction(async (tx) => {
      for (let i = 0; i < statementIds.length; i++) {
        await tx
          .update(statement)
          .set({ order: i + 1 })
          .where(and(eq(statement.id, statementIds[i]), eq(statement.courseId, courseId)));
      }
    });

    this.logger.log(`调整语句顺序: 课程=${courseId}, 数量=${statementIds.length}`);

    return { success: true };
  }
}
