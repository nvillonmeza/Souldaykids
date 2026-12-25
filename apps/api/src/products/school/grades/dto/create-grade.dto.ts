import {
  IsNotEmpty,
  IsUUID,
  IsNumber,
  IsString,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class CreateGradeDto {
  @IsNotEmpty()
  @IsUUID()
  enrollmentId: string;

  @IsNotEmpty()
  @IsUUID()
  courseSubjectId: string;

  @IsNotEmpty()
  @IsString()
  term: string; // e.g., "Q1", "P1"

  @IsNumber()
  @Min(0)
  score: number;

  @IsOptional()
  @IsString()
  comments?: string;
}
