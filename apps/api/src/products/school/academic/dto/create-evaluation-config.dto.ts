import { IsNotEmpty, IsJSON } from 'class-validator';

export class CreateEvaluationConfigDto {
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  gradingScale: any; // JSON
}
