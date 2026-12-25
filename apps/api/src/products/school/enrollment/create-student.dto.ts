import { IsNotEmpty, IsOptional, IsDateString, IsEnum } from 'class-validator';

export class CreateStudentDto {
  @IsNotEmpty()
  firstName: string;

  @IsNotEmpty()
  lastName: string;

  @IsNotEmpty()
  identification: string;

  @IsDateString()
  dateOfBirth: string;

  @IsNotEmpty()
  gender: string;

  @IsOptional()
  address?: string;

  // Guardian Info (Required for SoulDay Kids Integration)
  @IsNotEmpty()
  guardianFirstName: string;

  @IsNotEmpty()
  guardianLastName: string;

  @IsNotEmpty()
  guardianEmail: string;

  @IsNotEmpty()
  guardianIdentification: string;

  @IsOptional()
  guardianPhone?: string;
}
