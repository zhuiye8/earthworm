import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

import { AuthGuard } from "../guards/auth.guard";
import { GeneratePinyinDto } from "./dto/generate-pinyin.dto";
import { ToolService } from "./tool.service";

@ApiTags("Tool")
@Controller("tool")
export class ToolController {
  constructor(private readonly toolService: ToolService) {}

  @ApiOperation({
    summary: "生成课程打卡图",
  })
  @Get("dailySentence")
  dailySentence() {
    return this.toolService.dailySentence();
  }

  @ApiOperation({
    summary: "生成拼音",
  })
  @Post("pinyin/generate")
  @UseGuards(AuthGuard)
  async generatePinyin(@Body() dto: GeneratePinyinDto) {
    const pinyin = this.toolService.generatePinyin(dto.text);
    return { pinyin };
  }

  @ApiOperation({
    summary: "批量生成拼音",
  })
  @Post("pinyin/batch")
  @UseGuards(AuthGuard)
  async batchGeneratePinyin(@Body() body: { texts: string[] }) {
    const results = this.toolService.batchGeneratePinyin(body.texts);
    return { results };
  }
}
