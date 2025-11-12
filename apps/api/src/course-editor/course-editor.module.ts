import { Module } from "@nestjs/common";

import { CourseEditorController } from "./course-editor.controller";
import { CourseEditorService } from "./course-editor.service";
import { CoursePackOwnerGuard } from "./guards/course-pack-owner.guard";

@Module({
  controllers: [CourseEditorController],
  providers: [CourseEditorService, CoursePackOwnerGuard],
  exports: [CourseEditorService],
})
export class CourseEditorModule {}
