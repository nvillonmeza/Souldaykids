import { IsNotEmpty, IsOptional, IsUUID, IsString } from 'class-validator';

export class CreateCourseDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsUUID()
  academicPeriodId?: string;

  @IsOptional()
  @IsUUID()
  evaluationConfigId?: string;


  @IsOptional()
  @IsUUID()
  subjectId?: string;

  @IsOptional()
  @IsString()
  responsibleTeacher?: string;
}
