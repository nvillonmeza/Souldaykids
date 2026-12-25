import { IsEnum, IsOptional, IsObject, IsString } from 'class-validator';
import {
  InstitutionType,
  EducationLevel,
  TenantRegime,
  TenantPlan,
} from '@prisma/client';

export class UpdateTenantSettingsDto {
  @IsEnum(InstitutionType)
  @IsOptional()
  institutionType?: InstitutionType;

  @IsEnum(EducationLevel)
  @IsOptional()
  educationLevel?: EducationLevel;

  @IsEnum(TenantRegime)
  @IsOptional()
  regime?: TenantRegime;

  @IsEnum(TenantPlan)
  @IsOptional()
  plan?: TenantPlan;

  @IsOptional()
  @IsObject()
  colors?: Record<string, string>;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  primaryColor?: string;

  @IsOptional()
  @IsString()
  secondaryColor?: string;

  @IsOptional()
  @IsObject()
  admissionFormConfig?: Record<string, any>;

  @IsOptional()
  @IsObject()
  extraSettings?: Record<string, any>;
}
