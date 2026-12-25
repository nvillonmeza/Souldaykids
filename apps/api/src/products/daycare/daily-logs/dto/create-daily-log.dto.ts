import { IsString, IsEnum, IsDateString, IsObject } from 'class-validator';
import { IsOptional } from 'class-validator';

export class CreateDailyLogDto {
  @IsString()
  studentId: string;

  @IsDateString()
  date: string;

  @IsEnum(['FOOD', 'NAP', 'DIAPER', 'MOOD', 'ENTRY', 'EXIT', 'HEALTH'])
  type: 'FOOD' | 'NAP' | 'DIAPER' | 'MOOD' | 'ENTRY' | 'EXIT' | 'HEALTH';

  @IsOptional()
  @IsString()
  staffId?: string; // TenantUser ID

  @IsOptional()
  details?: any;

  @IsOptional()
  @IsString()
  photoUrl?: string; // JSON with specific details per type
}
