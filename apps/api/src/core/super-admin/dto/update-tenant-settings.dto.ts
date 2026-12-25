import { IsOptional, IsString, IsObject, IsEnum } from 'class-validator';
import { InstitutionType, EducationLevel, TenantRegime } from '@prisma/client';

export class UpdateTenantSettingsDto {
    @IsOptional()
    @IsEnum(InstitutionType)
    institutionType?: InstitutionType;

    @IsOptional()
    @IsEnum(EducationLevel)
    educationLevel?: EducationLevel;

    @IsOptional()
    @IsEnum(TenantRegime)
    regime?: TenantRegime;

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
    extraSettings?: Record<string, any>;
}
