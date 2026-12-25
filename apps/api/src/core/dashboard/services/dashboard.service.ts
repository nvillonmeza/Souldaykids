import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      activeStudents, 
      todayAttendance, 
      healthAlerts, 
      invoicesSummary, 
      paymentsSummary, 
      activePrograms,
      totalStaff,
      staffPresentToday
    ] = await Promise.all([
      // 1. Total Students
      this.prisma.student.count({ where: { tenantId } }),

      // 2. Attendance today (Present or Late counts as attendance)
      this.prisma.attendance.count({ 
        where: { 
          tenantId, 
          date: today, 
          status: { in: ['PRESENT', 'LATE'] as any[] } 
        } 
      }),

      // 3. Health Alerts (MedicalRecord with non-empty allergies or medications)
      this.prisma.medicalRecord.count({ 
        where: { 
          tenantId, 
          OR: [
            { AND: [{ allergies: { not: '' } }, { allergies: { not: null } }] },
            { AND: [{ medications: { not: '' } }, { medications: { not: null } }] }
          ]
        } 
      }),

      // 4. Financial Collection %
      this.prisma.invoice.aggregate({ 
        where: { 
          tenantId, 
          issuedDate: { gte: firstDayOfMonth } 
        }, 
        _sum: { amount: true } 
      }),

      this.prisma.payment.aggregate({ 
        where: { 
          tenantId, 
          status: 'APPROVED' as any, 
          paymentDate: { gte: firstDayOfMonth } 
        }, 
        _sum: { amount: true } 
      }),

      // 5. Active Courses/Programs
      this.prisma.course.count({ where: { tenantId } }),

      // 6. Total Staff (HR)
      (this.prisma as any).tenantUser.count({ where: { tenantId } }),

      // 7. Staff Attendance Today (HR)
      (this.prisma as any).staffAttendance.count({ 
        where: { 
          tenantId, 
          date: { gte: today, lt: tomorrow } 
        } 
      })
    ]);

    const targetRevenue = invoicesSummary?._sum?.amount || 0;
    const currentRevenue = paymentsSummary?._sum?.amount || 0;
    const collectionRate = targetRevenue > 0 ? ((currentRevenue / targetRevenue) * 100).toFixed(0) : '0';

    const monthName = today.toLocaleString('es-ES', { month: 'long' });

    return {
      activeStudents,
      todayAttendance,
      healthAlerts,
      collectionPercentage: collectionRate,
      collectionMonth: monthName.charAt(0).toUpperCase() + monthName.slice(1),
      activePrograms,
      hr: {
        totalStaff,
        staffPresentToday,
        attendanceRate: totalStaff > 0 ? ((staffPresentToday / totalStaff) * 100).toFixed(0) : '100'
      }
    };
  }
}
