import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';

@Injectable()
export class HrService {
    constructor(private prisma: PrismaService) {}

    async listEmployees(tenantId: string) {
        const staff = await this.prisma.staffProfile.findMany({
            where: { tenantId },
            include: {
                tenantUser: {
                    include: {
                        user: true
                    }
                }
            }
        });

        return staff.map(s => ({
            id: s.id,
            name: s.tenantUser.user.fullName,
            role: s.tenantUser.role,
            status: s.tenantUser.status,
            email: s.tenantUser.user.email
        }));
    }
}
