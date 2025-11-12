import { IsNotEmpty, IsString } from "class-validator";

export class CreateStatementDto {
  @IsNotEmpty()
  @IsString()
  chinese: string;

  @IsNotEmpty()
  @IsString()
  english: string;

  @IsNotEmpty()
  @IsString()
  soundmark: string; // 拼音或音标
}
