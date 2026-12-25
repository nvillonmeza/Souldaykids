import { TenantPlan } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateTenantPlanDto {
  @IsEnum(TenantPlan)
  plan: TenantPlan;
}
