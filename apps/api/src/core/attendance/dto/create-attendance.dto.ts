import { IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';

export class CreateAttendanceDto {
  @IsString()
  studentId: string;

  @IsString()
  courseId: string;

  @IsDateString()
  date: string;

  @IsEnum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'])
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  arrivedAt?: string;
}

export class BulkAttendanceDto {
  @IsString()
  courseId: string;

  @IsDateString()
  date: string;

  records: Array<{
    studentId: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
    notes?: string;
    arrivedAt?: string;
  }>;
}
