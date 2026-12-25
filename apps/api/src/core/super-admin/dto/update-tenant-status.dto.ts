import { IsEnum } from 'class-validator';

export enum SaaSTenantStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
}

export class UpdateTenantStatusDto {
  @IsEnum(SaaSTenantStatus)
  status: SaaSTenantStatus;
}
