import { IsBoolean, IsInt, IsJSON, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateSaasPlanDto {
    @IsString()
    name: string;

    @IsString()
    code: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNumber()
    @Min(0)
    monthlyPrice: number;

    @IsInt()
    @Min(0)
    maxStudents: number;

    @IsInt()
    @Min(0)
    maxUsers: number;

    @IsOptional()
    @IsJSON()
    features?: any;
}

export class UpdateSaasPlanDto {
    @IsOptional() @IsString() name?: string;
    @IsOptional() @IsString() code?: string;
    @IsOptional() @IsString() description?: string;
    @IsOptional() @IsNumber() @Min(0) monthlyPrice?: number;
    @IsOptional() @IsInt() @Min(0) maxStudents?: number;
    @IsOptional() @IsInt() @Min(0) maxUsers?: number;
    @IsOptional() @IsJSON() features?: any;
    @IsOptional() @IsBoolean() isActive?: boolean;
}
