import { IsNotEmpty, IsEnum } from 'class-validator';
import { ProgramType } from '@prisma/client';

export class CreateProgramDto {
  @IsNotEmpty()
  name: string;

  @IsEnum(ProgramType)
  type: ProgramType;
}
