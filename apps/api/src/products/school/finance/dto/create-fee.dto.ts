import { IsNotEmpty, IsNumber, IsEnum, IsOptional, Min } from 'class-validator';
import { FeeType } from '@prisma/client';

export class CreateFeeDto {
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsNumber()
  dueDay?: number; // Day of the month (1-31)

  @IsEnum(FeeType)
  type: FeeType;
}
