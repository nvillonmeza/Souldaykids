import { IsOptional, IsString, IsBoolean, IsDateString, IsArray } from 'class-validator';

export class UpdateAdmissionFichaDto {
  // Datos del Aspirante (Ampliación)
  @IsOptional()
  @IsString()
  placeOfBirth?: string;

  @IsOptional()
  @IsString()
  courseApplied?: string;

  @IsOptional()
  @IsBoolean()
  prevAdmissionRequested?: boolean;

  // Datos Médicos
  @IsOptional()
  @IsBoolean()
  hasExternalSupport?: boolean;

  @IsOptional()
  @IsString()
  supportTypes?: string; // Ej: "Tratamiento Médico, Apoyo Psicológico"

  @IsOptional()
  @IsString()
  supportStartEnd?: string;

  @IsOptional()
  @IsBoolean()
  isTakingPsychotropic?: boolean;

  @IsOptional()
  @IsString()
  psychotropicDrug?: string;

  @IsOptional()
  @IsString()
  psychotropicDose?: string;

  @IsOptional()
  @IsString()
  otherTreatments?: string;

  // Datos del Padre
  @IsOptional()
  @IsString()
  fatherFullName?: string;

  @IsOptional()
  @IsString()
  fatherEmail?: string;

  @IsOptional()
  @IsString()
  fatherIdentification?: string;

  @IsOptional()
  @IsDateString()
  fatherBirthDate?: string;

  @IsOptional()
  @IsString()
  fatherBirthPlace?: string;

  @IsOptional()
  @IsString()
  fatherProfession?: string;

  @IsOptional()
  @IsString()
  fatherWorkPlace?: string;

  @IsOptional()
  @IsString()
  fatherConventionalPhone?: string;

  // Datos de la Madre
  @IsOptional()
  @IsString()
  motherFullName?: string;

  @IsOptional()
  @IsString()
  motherEmail?: string;

  @IsOptional()
  @IsString()
  motherIdentification?: string;

  @IsOptional()
  @IsDateString()
  motherBirthDate?: string;

  @IsOptional()
  @IsString()
  motherBirthPlace?: string;

  @IsOptional()
  @IsString()
  motherProfession?: string;

  @IsOptional()
  @IsString()
  motherWorkPlace?: string;

  @IsOptional()
  @IsString()
  motherConventionalPhone?: string;

  // Datos del Representante (si aplica)
  @IsOptional()
  @IsString()
  repRelationship?: string;

  @IsOptional()
  @IsDateString()
  repBirthDate?: string;

  @IsOptional()
  @IsString()
  repBirthPlace?: string;

  @IsOptional()
  @IsString()
  repProfession?: string;

  @IsOptional()
  @IsString()
  repWorkPlace?: string;

  @IsOptional()
  @IsString()
  repConventionalPhone?: string;

  @IsOptional()
  @IsString()
  repIdentification?: string;

  @IsOptional()
  @IsString()
  repEmail?: string;

  @IsOptional()
  @IsString()
  repFullName?: string;

  @IsOptional()
  @IsString()
  financialResponsible?: 'MOM' | 'DAD' | 'OTHER';

  @IsOptional()
  @IsString()
  studentPhotoUrl?: string;

  @IsOptional()
  @IsString()
  studentSignatureUrl?: string;

  @IsOptional()
  @IsString()
  fatherSignatureUrl?: string;

  @IsOptional()
  @IsString()
  motherSignatureUrl?: string;

  @IsOptional()
  @IsString()
  repSignatureUrl?: string;
}
