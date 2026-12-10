
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    ServiceUnavailableException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserStatus } from '../users/enums/user-status.enum';

import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

import { VerifyCodeService } from './verify-code.service';
import { VerifyCodeType } from './enums/verify-code-type.enum';
import { MailService } from '../mail/mail.service';
import { VerifyEmailDto } from './dto/verify-email.dto';

import { AuthMapper } from './mappers/auth.mapper';
import { UserMapper } from '../users/mappers/user.mapper';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly verifyCodeService: VerifyCodeService,
        private readonly mailService: MailService,
        private readonly dataSource: DataSource,
    ) { }


    async register(dto: RegisterDto) {
        const user = await this.usersService.create({
            name: dto.name,
            username: dto.username,
            email: dto.email,
            course: dto.course,
            password_hash: dto.password,
        });

        const code = await this.verifyCodeService.generateCode(
            user.id,
            VerifyCodeType.ACTIVATION,
        );

        try {
            await this.mailService.sendActivationCode(
                user.email,
                code,
            );
            return AuthMapper.toRegisterResponse(user);
        } catch {
            throw new ServiceUnavailableException(
                'Account created, but the activation email could not be sent. Please request a new activation code.',
            )


        }
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findByEmail(dto.email);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verificar senha
        const passwordIsValid = await bcrypt.compare(
            dto.password,
            user.password_hash,
        );

        if (!passwordIsValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verificar se a suspensão já expirou
        const updatedUser = await this.usersService
            .findByIdAndCheckSuspension(user.id);

        if (updatedUser.status === 'SUSPENDED') {
            throw new ForbiddenException({
                message: 'Account is suspended',
                reason: updatedUser.suspensionReason,
                suspendedUntil: updatedUser.suspendedUntil,
            });
        }

        if (updatedUser.status !== 'ACTIVE') {
            throw new UnauthorizedException('Account is not active');
        }

        // Gerar JWT
        const payload = {
            sub: updatedUser.id,
        };

        const accessToken = await this.jwtService.signAsync(payload);

        return {
            access_token: accessToken,
            token_type: 'Bearer',
        };
    }

    async verifyEmail(dto: VerifyEmailDto) {
        await this.dataSource.transaction(async (manager) => {
            const user = await manager
                .getRepository(User)
                .createQueryBuilder('user')
                .setLock('pessimistic_write')
                .where('user.email = :email', { email: dto.email })
                .getOne();

            if (!user) {
                throw new BadRequestException(
                    'Invalid email or verification code',
                );
            }

            if (user.status !== UserStatus.PENDING) {
                throw new BadRequestException(
                    'Account is not pending activation',
                );
            }

            await this.verifyCodeService.verifyCode(
                user.id,
                dto.code,
                VerifyCodeType.ACTIVATION,
                manager,
            );

            user.status = UserStatus.ACTIVE;

            await manager.save(User, user);
        });

        return {
            message: 'Account activated successfully',
        };
    }

    async resendActivationCode(email: string) {
        const message = 'If the account is pending, a new activation code will be sent';

        const result = await this.dataSource.transaction(async (manager) => {
            const user = await manager
                .getRepository(User)
                .createQueryBuilder('user')
                .setLock('pessimistic_write')
                .where('user.email = :email', { email })
                .getOne();

            if (!user || user.status !== UserStatus.PENDING) {
                return null;
            }

            const code = await this.verifyCodeService.generateCode(
                user.id,
                VerifyCodeType.ACTIVATION,
                manager,
            );

            return {
                email: user.email,
                code,
            };
        });

        if (result) {
            try {
                await this.mailService.sendActivationCode(
                    result.email,
                    result.code,
                );
            } catch {
                throw new ServiceUnavailableException(
                    'Activation email could not be sent. Please try again later.',
                );
            }
        }

        return { message };
    }

    async getProfile(id: string) {
        const user = await this.usersService.findById(id);

        return UserMapper.toResponse(user);
    }

    async getRegistrationStatus(userId: string) {
        const user = await this.dataSource
            .getRepository(User)
            .findOne({
                where: { id: userId },
            });

        if (!user || user.status !== UserStatus.PENDING) {
            return {
                pending: false,
                expiresAt: null,
            };
        }

        const expiresAt =
            await this.verifyCodeService.getActivationExpiration(user.id);

        return {
            pending: true,
            expiresAt,
        };
    }

}
