import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

export interface EnrollmentWelcomePayload {
  to: string;
  parentName: string;
  studentName: string;
  courseName: string;
}

export interface QrGateAlertPayload {
  to: string;
  parentName: string;
  studentName: string;
  action: 'CHECK_IN' | 'CHECK_OUT';
  actorName: string;
  actorRelationship: string;
  actorIdentification?: string;
  verifiedByName: string;
  timeText: string;
  notes?: string;
}

@Injectable()
export class TransactionalMailService {
  private readonly logger = new Logger(TransactionalMailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly fromAddress: string;
  private readonly appPublicUrl: string;

  constructor() {
    this.fromAddress =
      process.env.SMTP_FROM || 'SoulDay Kids <administrador@souldaykids.com>';
    this.appPublicUrl =
      process.env.APP_PUBLIC_URL || 'https://educations.souldaykids.com';

    const host = process.env.SMTP_HOST?.trim();
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS?.trim();
    const port = Number(process.env.SMTP_PORT || 587);

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
        tls: {
          rejectUnauthorized: process.env.SMTP_TLS_REJECT_UNAUTHORIZED !== 'false',
        },
      });
      this.logger.log(`SMTP transaccional configurado (${host}:${port})`);
    } else {
      this.logger.warn(
        'SMTP transaccional no configurado (define SMTP_HOST, SMTP_USER, SMTP_PASS para activar envíos automáticos).',
      );
    }
  }

  private escapeHtml(text: string): string {
    return (text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async sendEnrollmentWelcomeEmail(
    payload: EnrollmentWelcomePayload,
  ): Promise<{ sent: boolean; reason?: string }> {
    const email = (payload.to || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return { sent: false, reason: 'invalid_email' };
    }
    if (!this.transporter) {
      return { sent: false, reason: 'smtp_not_configured' };
    }

    const parent = this.escapeHtml(payload.parentName || 'Representante');
    const student = this.escapeHtml(payload.studentName || 'tu pequeño/a');
    const course = this.escapeHtml(payload.courseName || 'SoulDay Kids');
    const portalUrl = this.escapeHtml(this.appPublicUrl);

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: #0f172a; color: #ffffff; padding: 20px 24px; border-radius: 12px 12px 0 0;">
          <h2 style="margin: 0; font-size: 20px;">¡Bienvenidos a SoulDay Kids!</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <p>Hola <strong>${parent}</strong>,</p>
          <p>Confirmamos que <strong>${student}</strong> ha sido matriculado/a exitosamente en el aula <strong>${course}</strong>.</p>
          <p>Ya puedes ingresar a la plataforma de familias para revisar la bitácora diaria, fotos y novedades:</p>
          <p style="margin: 20px 0;">
            <a href="${portalUrl}" style="background: #2563eb; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Ingresar a SoulDay Kids
            </a>
          </p>
          <p style="font-size: 13px; color: #475569;">
            <strong>Correo de acceso:</strong> ${this.escapeHtml(email)}<br/>
            Si es tu primer ingreso, utiliza la contraseña inicial proporcionada por administración.
          </p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #64748b; margin: 0;">
            SoulDay Kids · Mensaje automático de confirmación de matrícula.
          </p>
        </div>
      </div>
    `;

    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to: email,
        subject: `Matrícula confirmada en SoulDay Kids — ${payload.studentName}`,
        html,
      });
      this.logger.log(`Correo de bienvenida enviado a ${email}`);
      return { sent: true };
    } catch (err: any) {
      this.logger.error(`Error enviando correo a ${email}: ${err?.message || err}`);
      return { sent: false, reason: err?.message || 'send_error' };
    }
  }

  async sendQrGateAlertEmail(
    payload: QrGateAlertPayload,
  ): Promise<{ sent: boolean; reason?: string }> {
    const email = (payload.to || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return { sent: false, reason: 'invalid_email' };
    }
    if (!this.transporter) {
      return { sent: false, reason: 'smtp_not_configured' };
    }

    const isCheckIn = payload.action === 'CHECK_IN';
    const badgeColor = isCheckIn ? '#16a34a' : '#2563eb';
    const actionTitle = isCheckIn ? 'Ingreso registrado en guardería' : 'Retiro verificado en puerta';
    const actionVerb = isCheckIn ? 'entregado/a' : 'retirado/a';

    const parent = this.escapeHtml(payload.parentName || 'Representante');
    const student = this.escapeHtml(payload.studentName);
    const actor = this.escapeHtml(payload.actorName);
    const rel = this.escapeHtml(payload.actorRelationship || 'Autorizado');
    const actorId = payload.actorIdentification ? ` (C.I. ${this.escapeHtml(payload.actorIdentification)})` : '';
    const staff = this.escapeHtml(payload.verifiedByName || 'Equipo SoulDay');
    const timeText = this.escapeHtml(payload.timeText);
    const notesBlock = payload.notes
      ? `<p style="margin-top: 12px; padding: 10px; background: #f8fafc; border-radius: 6px; font-size: 13px;"><strong>Observación:</strong> ${this.escapeHtml(payload.notes)}</p>`
      : '';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background: ${badgeColor}; color: #ffffff; padding: 18px 24px; border-radius: 12px 12px 0 0;">
          <h2 style="margin: 0; font-size: 19px;">${actionTitle}</h2>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <p>Hola <strong>${parent}</strong>,</p>
          <p>Te confirmamos que <strong>${student}</strong> fue <strong>${actionVerb}</strong> de forma segura:</p>
          <ul style="background: #f8fafc; padding: 14px 20px; border-radius: 8px; list-style: none; margin: 16px 0;">
            <li><strong>Hora:</strong> ${timeText}</li>
            <li><strong>Persona autorizada:</strong> ${actor} — ${rel}${actorId}</li>
            <li><strong>Verificado por:</strong> ${staff}</li>
          </ul>
          ${notesBlock}
          <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
            SoulDay Kids · Control de Seguridad QR en Puerta. Si no reconoces este movimiento, comunícate de inmediato con administración.
          </p>
        </div>
      </div>
    `;

    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to: email,
        subject: `${isCheckIn ? 'Ingreso' : 'Retiro'} verificado — ${payload.studentName} (${payload.timeText})`,
        html,
      });
      this.logger.log(`Alerta QR (${payload.action}) enviada a ${email}`);
      return { sent: true };
    } catch (err: any) {
      this.logger.error(`Error enviando alerta QR a ${email}: ${err?.message || err}`);
      return { sent: false, reason: err?.message || 'send_error' };
    }
  }
}
