import {
    Injectable,
    UnauthorizedException,
    BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const normalizedEmail = (email || '').trim().toLowerCase();
        if (!normalizedEmail || !pass) return null;

        // Autenticación directa contra DB Local (insensible a mayúsculas/espacios)
        const user = await this.prisma.user.findFirst({
            where: {
                email: {
                    equals: normalizedEmail,
                    mode: 'insensitive',
                },
            },
        });

        if (user) {
            const isMatch = await bcrypt.compare(pass, user.encryptedPassword);
            if (isMatch) {
                console.log(`✅ Auth Local Exitosa: ${user.email}`);
                const { encryptedPassword, ...result } = user;
                return result;
            }
            console.log(`❌ Contraseña incorrecta para: ${user.email}`);
        } else {
            console.log(`[AuthService] Usuario NO encontrado: ${normalizedEmail}`);
        }
        return null;
    }

    async login(loginDto: LoginDto) {
        const user = await this.validateUser(loginDto.email, loginDto.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        return this.generateToken(user);
    }

    async generateToken(user: any) {
        // SoulDay Kids: Get role from TenantUser for the default tenant
        const tenantUser = await this.prisma.tenantUser.findFirst({
            where: { userId: user.id }
        });

        let children: { id: string, name: string }[] = [];
        if (tenantUser?.role === 'GUARDIAN') {
            const guardian = await this.prisma.guardian.findFirst({
                where: { userId: user.id }
            });
            if (guardian) {
                const links = await this.prisma.studentGuardian.findMany({
                    where: { guardianId: guardian.id },
                    include: { student: true }
                });
                children = links.map(l => ({ 
                    id: l.studentId, 
                    name: l.student.firstName 
                }));
            }
        }

        const payload = { 
            sub: user.id, 
            email: user.email, 
            tenantId: tenantUser?.tenantId,
            role: tenantUser?.role,
            children // Ahora incluye id y name
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                avatarUrl: user.avatarUrl,
                role: tenantUser?.role || 'USER',
                children
            },
        };
    }

    async validateOrCreateOAuthUser(profile: { email: string; fullName: string }) {
        let user = await this.prisma.user.findUnique({ where: { email: profile.email } });

        if (!user) {
            // Auto-provisioning silently
            const randomPass = uuidv4();
            const hashedPassword = await bcrypt.hash(randomPass, 10);

            user = await this.prisma.user.create({
                data: {
                    email: profile.email,
                    fullName: profile.fullName,
                    encryptedPassword: hashedPassword,
                },
            });

            // Asignar rol por defecto en el primer tenant que exista
            const baseTenant = await this.prisma.tenant.findFirst();

            if (baseTenant) {
                await this.prisma.tenantUser.create({
                    data: {
                        userId: user.id,
                        tenantId: baseTenant.id,
                        role: 'TEACHER', // Todos los nuevos sincros ERP asumen este rol por defecto
                        status: 'ACTIVE'
                    }
                });
            }
        }

        return user;
    }

    async register(registerDto: RegisterDto) {
        const existing = await this.prisma.user.findUnique({
            where: { email: registerDto.email },
        });

        if (existing) {
            throw new BadRequestException('User already exists');
        }

        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                email: registerDto.email,
                fullName: registerDto.fullName,
                encryptedPassword: hashedPassword,
            },
        });

        const { encryptedPassword, ...result } = user;
        return result;
    }

    async getTenantInfo(userId: string) {
        const tenantUser = await (this.prisma.tenantUser as any).findFirst({
            where: { userId, status: 'ACTIVE' },
            orderBy: { id: 'asc' },
            include: {
                tenant: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        educationLevel: true,
                        institutionType: true,
                        plan: true,
                        settings: true,
                    },
                },
            },
        });

        if (!tenantUser) return null;

        return {
            ...(tenantUser.tenant as Record<string, any>),
            role: tenantUser.role,
        };
    }
}
