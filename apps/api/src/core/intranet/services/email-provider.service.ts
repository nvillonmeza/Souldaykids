import { Injectable, Logger } from '@nestjs/common';
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const nodemailer = require('nodemailer');

@Injectable()
export class EmailProviderService {
    private readonly logger = new Logger(EmailProviderService.name);

    private getImapConfig(user: string, pass: string) {
        return {
            host: 'mail.souldaykids.com',
            port: 993,
            secure: true,
            auth: {
                user,
                pass,
            },
            logger: false,
        };
    }

    private getSmtpConfig(user: string, pass: string) {
        return {
            host: 'mail.souldaykids.com',
            port: 465,
            secure: true,
            auth: {
                user,
                pass,
            },
        };
    }

    async listFolders(user: string, pass: string) {
        const client = new ImapFlow(this.getImapConfig(user, pass));
        await client.connect();
        try {
            const folders = await client.list();
            return folders.map((f: any) => ({
                path: f.path,
                name: f.name,
                delimiter: f.delimiter,
            }));
        } finally {
            await client.logout();
        }
    }

    async listMessages(user: string, pass: string, folder = 'INBOX', limit = 20) {
        const client = new ImapFlow(this.getImapConfig(user, pass));
        await client.connect();
        try {
            const lock = await client.getMailboxLock(folder);
            try {
                const messages: any[] = [];
                // ImapFlow fetch returns an async generator
                // We use '*' to fetch all and then take the last ones, 
                // or better use a range if we know the count.
                // For simplicity in this native module, we fetch the recent ones.
                for await (const msg of client.fetch('1:*', { envelope: true, flags: true })) {
                    messages.push({
                        uid: msg.uid,
                        seq: msg.seq,
                        subject: msg.envelope?.subject || '(Sin Asunto)',
                        from: msg.envelope?.from ? msg.envelope.from[0] : { address: 'unknown' },
                        to: msg.envelope?.to,
                        date: msg.envelope?.date,
                        flags: Array.from(msg.flags || []),
                        isRead: msg.flags?.has('\\Seen') || false,
                    });
                }
                return messages.slice(-limit).reverse(); 
            } finally {
                lock.release();
            }
        } finally {
            await client.logout();
        }
    }

    async getMessage(user: string, pass: string, uid: string, folder = 'INBOX') {
        const client = new ImapFlow(this.getImapConfig(user, pass));
        await client.connect();
        try {
            const lock = await client.getMailboxLock(folder);
            try {
                const msg = await client.fetchOne(uid, { source: true });
                if (!msg) return null;

                const parsed = await simpleParser(msg.source);
                return {
                    uid,
                    subject: parsed.subject,
                    from: parsed.from?.value[0],
                    to: parsed.to,
                    date: parsed.date,
                    html: parsed.html || parsed.textAsHtml,
                    text: parsed.text,
                    attachments: (parsed.attachments || []).map((a: any) => ({
                        filename: a.filename,
                        contentType: a.contentType,
                        size: a.size,
                    })),
                };
            } finally {
                lock.release();
            }
        } finally {
            await client.logout();
        }
    }

    async sendEmail(user: string, pass: string, data: { to: string; subject: string; html: string; text?: string }) {
        const transporter = nodemailer.createTransport(this.getSmtpConfig(user, pass));
        return transporter.sendMail({
            from: user,
            to: data.to,
            subject: data.subject,
            text: data.text,
            html: data.html,
        });
    }
}
