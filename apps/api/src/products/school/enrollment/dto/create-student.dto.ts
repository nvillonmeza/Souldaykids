import { IsNotEmpty, IsOptional, IsDateString, IsEnum } from 'class-validator';

export class CreateStudentDto {
  @IsNotEmpty()
  firstName: string;

  @IsNotEmpty()
  lastName: string;

  @IsNotEmpty()
  identification: string; // Cédula

  @IsDateString()
  dateOfBirth: string;

  @IsNotEmpty()
  @IsEnum(['MALE', 'FEMALE', 'OTHER'])
  gender: string;

  @IsOptional()
  address?: string;

  @IsNotEmpty()
  guardianEmail: string;

  @IsNotEmpty()
  guardianFirstName: string;

  @IsNotEmpty()
  guardianLastName: string;

  @IsNotEmpty()
  guardianIdentification: string;

  @IsNotEmpty()
  guardianPhone: string;
}
