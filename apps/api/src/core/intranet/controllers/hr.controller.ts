import { Controller, Get, UseGuards } from '@nestjs/common';
import { HrService } from '../services/hr.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentTenant } from '@core/common/decorators/tenant.decorator';


@Controller('intranet/hr')
@UseGuards(JwtAuthGuard)
export class HrController {
    constructor(private readonly hrService: HrService) {}

    @Get('employees')
    listEmployees(@CurrentTenant() tenant: any) {
        return this.hrService.listEmployees(tenant.id);
    }

}
