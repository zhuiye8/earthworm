import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, ValidateNested } from "class-validator";

import { CreateStatementDto } from "./create-statement.dto";

export class BatchImportStatementsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateStatementDto)
  statements: CreateStatementDto[];
}
