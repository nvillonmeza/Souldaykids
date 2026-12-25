import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UpdateTenantSettingsDto } from '../dto/update-tenant-settings.dto';

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  async updateSettings(tenantId: string, dto: UpdateTenantSettingsDto) {
    // Get current settings
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { settings: true },
    });

    // Merge with new settings
    const currentSettings = (tenant?.settings as any) || {};
    const updatedSettings = {
      ...currentSettings,
      ...dto,
      admissionFormConfig: dto.admissionFormConfig !== undefined
        ? dto.admissionFormConfig
        : currentSettings.admissionFormConfig,
      // Deep merge colors if provided
      colors: dto.colors
        ? {
            ...(currentSettings.colors || {}),
            ...dto.colors,
          }
        : currentSettings.colors,
    };

    // Update tenant
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        settings: updatedSettings,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        educationLevel: true,
        institutionType: true,
        settings: true,
      },
    });
  }

  async getSettings(tenantId: string) {
    return this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        slug: true,
        educationLevel: true,
        institutionType: true,
        settings: true,
      },
    });
  }

  async getPublicInfo(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        name: true,
        slug: true,
        settings: true,
      },
    });

    if (!tenant) return null;

    const settings = (tenant.settings as any) || {};

    return {
      name: tenant.name,
      slug: tenant.slug,
      logoUrl: settings.logoUrl,
      admissionFormConfig: settings.admissionFormConfig || null,
      contact: {
        phone: settings.contact?.phone || settings.phone || 'N/A',
        email: settings.contact?.email || settings.email || 'info@souldaykids.com',
        address: settings.contact?.address || settings.address || 'Quito, Ecuador',
      },
      social: settings.social || {
        facebook: '',
        instagram: '',
        linkedin: '',
      },
    };
  }
}
