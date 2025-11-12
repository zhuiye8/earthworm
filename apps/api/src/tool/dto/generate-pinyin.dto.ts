import { IsNotEmpty, IsString } from 'class-validator';

export class GeneratePinyinDto {
  @IsNotEmpty({ message: '文本不能为空' })
  @IsString()
  text: string;
}
