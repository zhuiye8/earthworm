import { IsBoolean, IsOptional, IsString } from "class-validator";

export class UpdateCoursePackDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  cover?: string;

  @IsOptional()
  @IsString()
  shareLevel?: string;

  @IsOptional()
  @IsBoolean()
  isFree?: boolean;
}
