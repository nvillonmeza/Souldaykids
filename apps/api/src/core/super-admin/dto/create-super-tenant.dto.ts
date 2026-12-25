import {
  EducationLevel,
  InstitutionType,
  TenantPlan,
  TenantRegime,
} from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  Matches,
} from 'class-validator';

export class CreateSuperTenantDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9.-]+\.[a-z]{2,}$/i, {
    message: 'customDomain must be a valid domain',
  })
  customDomain?: string;

  @IsString()
  @IsNotEmpty()
  ruc: string;

  @IsEnum(InstitutionType)
  institutionType: InstitutionType;

  @IsEnum(TenantRegime)
  regime: TenantRegime;

  @IsEnum(TenantPlan)
  @IsOptional()
  plan?: TenantPlan;

  @IsEnum(EducationLevel)
  @IsOptional()
  educationLevel?: EducationLevel;

  @IsEmail()
  ownerEmail: string;

  @IsString()
  @IsNotEmpty()
  ownerFullName: string;

  @IsString()
  @MinLength(6)
  ownerPassword: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  primaryColor?: string;

  @IsOptional()
  @IsString()
  secondaryColor?: string;
}
