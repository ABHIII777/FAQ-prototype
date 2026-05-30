import { IsNotEmpty, IsString, IsOptional, MinLength } from 'class-validator';

export class CreateAnswerDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  description: string;

  @IsString()
  @IsOptional()
  parentId?: string; // Optional: ID of parent answer if this is a sub-reply
}
