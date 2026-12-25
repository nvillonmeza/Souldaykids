import { IsNotEmpty, IsUUID, IsOptional } from 'class-validator';

export class CreateCourseSubjectDto {
  @IsNotEmpty()
  @IsUUID()
  courseId: string;

  @IsNotEmpty()
  @IsUUID()
  subjectId: string;

  @IsOptional()
  @IsUUID()
  teacherId?: string;
}
