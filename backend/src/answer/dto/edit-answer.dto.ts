import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class EditAnswerDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  description: string;
}
