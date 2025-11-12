import { Module } from "@nestjs/common";

import { GlobalModule } from "../global/global.module";
import { TtsCacheService } from "./tts-cache.service";
import { TtsController } from "./tts.controller";
import { TtsService } from "./tts.service";

@Module({
  imports: [GlobalModule],
  providers: [TtsService, TtsCacheService],
  controllers: [TtsController],
  exports: [TtsService, TtsCacheService],
})
export class TtsModule {}
