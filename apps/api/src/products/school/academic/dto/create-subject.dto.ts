import { IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateSubjectDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  programId?: string;

  @IsOptional()
  credits?: number;

  @IsBoolean()
  @IsOptional()
  isOptional?: boolean;
}
