import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCoursePackDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  cover?: string;

  @IsOptional()
  @IsString()
  shareLevel?: string; // "public" | "private" | "founder_only"

  @IsOptional()
  @IsBoolean()
  isFree?: boolean;
}
