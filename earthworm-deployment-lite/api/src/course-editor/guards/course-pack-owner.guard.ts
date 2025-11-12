import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";

import { coursePack } from "@earthworm/schema";
import { DB, DbType } from "../../global/providers/db.provider";

/**
 * 课程包所有者守卫
 * 确保只有课程包的创建者才能编辑/删除
 */
@Injectable()
export class CoursePackOwnerGuard implements CanActivate {
  constructor(@Inject(DB) private db: DbType) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.userId;
    const coursePackId = request.params.coursePackId || request.params.id;

    if (!userId) {
      throw new ForbiddenException("需要登录");
    }

    if (!coursePackId) {
      // 对于创建操作，不需要检查所有权
      return true;
    }

    // 查询课程包
    const pack = await this.db.query.coursePack.findFirst({
      where: eq(coursePack.id, coursePackId),
    });

    if (!pack) {
      throw new NotFoundException("课程包不存在");
    }

    // 检查是否为创建者
    if (pack.creatorId !== userId) {
      throw new ForbiddenException("您没有权限编辑此课程包");
    }

    return true;
  }
}
