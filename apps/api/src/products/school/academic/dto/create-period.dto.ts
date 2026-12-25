import { IsNotEmpty, IsDateString, IsEnum } from 'class-validator';
import { AcademicPeriodType } from '@prisma/client';

export class CreateAcademicPeriodDto {
  @IsNotEmpty()
  name: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsEnum(AcademicPeriodType)
  type: AcademicPeriodType;
}
