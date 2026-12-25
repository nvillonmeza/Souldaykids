import { IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  courseSubjectId: string;

  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['HOMEWORK', 'PROJECT', 'EXAM_REMINDER', 'RESOURCE'])
  type: 'HOMEWORK' | 'PROJECT' | 'EXAM_REMINDER' | 'RESOURCE';

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsString()
  @IsOptional()
  attachmentUrl?: string;
}
