import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

export enum VoiceNameEnum {
  // 中文语音（有道TTS）
  ZH_FEMALE = "youxiaoqin", // 中文女声（晓琴）
  ZH_MALE = "youxiaoxun", // 中文男声（晓勋）

  // 英文语音 - 使用免费的dictvoice API
  EN_FEMALE = "en-female",
  EN_MALE = "en-male",
}

export class SynthesizeTtsDto {
  @IsNotEmpty()
  @IsString()
  text: string;

  @IsOptional()
  @IsEnum(VoiceNameEnum)
  voiceName?: VoiceNameEnum = VoiceNameEnum.ZH_FEMALE;
}
