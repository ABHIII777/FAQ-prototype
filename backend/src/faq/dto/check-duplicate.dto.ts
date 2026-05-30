import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CheckDuplicateDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title: string;
}
