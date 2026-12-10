
import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { getLocalFileUrl, removeLocalFile } from '../common/uploads/multer.config';
import path from 'path';
import * as fs from 'node:fs';
import { ChangeEmailDto } from './dto/change-email.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    async create(dto: CreateUserDto): Promise<User> {
        const { password_hash, ...userData } = dto;

        const existingUsername = await this.findByUsername(dto.username);

        if (existingUsername) {
            throw new ConflictException('Username already in use');
        }

        const existingEmail = await this.findByEmail(dto.email);

        if (existingEmail) {
            throw new ConflictException('Email already in use');
        }

        const hashedPassword = await bcrypt.hash(password_hash, 12);

        const user = this.usersRepository.create({
            ...userData,
            password_hash: hashedPassword,
        });

        try {
            return await this.usersRepository.save(user);
        } catch (error) {
            this.handleUniqueViolation(error);
            throw error;
        }
    }

    async findById(id: string): Promise<User> {
        const user = await this.usersRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { email },
        });
    }


    async findByUsername(username: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { username },
        });
    }




    async update(
        id: string,
        dto: UpdateUserDto,
        file?: Express.Multer.File,
    ): Promise<User> {
        try {
            const user = await this.findById(id);
            const previousAvatar = user.avatarUrl; // guarda o caminho antigo

            if (dto.username !== undefined) {
                const existingUsername = await this.findByUsername(dto.username);

                if (existingUsername && existingUsername.id !== id) {
                    throw new ConflictException('Username already in use');
                }

                user.username = dto.username;
            }

            if (dto.email !== undefined) {
                const existingEmail = await this.findByEmail(dto.email);

                if (existingEmail && existingEmail.id !== id) {
                    throw new ConflictException('Email already in use');
                }

                user.email = dto.email;
            }

            if (dto.name !== undefined) {
                user.name = dto.name;
            }

            if (dto.course !== undefined) {
                user.course = dto.course;
            }

            if (file) {
                user.avatarUrl = getLocalFileUrl('avatars', file);
            }

            const updatedUser = await this.usersRepository.save(user);

            if (file && previousAvatar) {
                const oldFilePath = path.join(process.cwd(), 'public', previousAvatar);
                await fs.promises.unlink(oldFilePath).catch(() => undefined);
            }

            return updatedUser;
        } catch (error) {
            await removeLocalFile(file);
            this.handleUniqueViolation(error);
            throw error;
        }
    }


    async delete(id: string): Promise<void> {
        const user = await this.findById(id);

        await this.usersRepository.remove(user);
    }



    async changePassword(id: string, dto: ChangePasswordDto): Promise<void> {
        const user = await this.findById(id);

        const isPasswordValid = await bcrypt.compare(
            dto.currentPassword,
            user.password_hash,
        );

        if (!isPasswordValid) {
            throw new BadRequestException('Current password is incorrect');
        }

        const isSamePassword = await bcrypt.compare(
            dto.newPassword,
            user.password_hash,
        );

        if (isSamePassword) {
            throw new BadRequestException('The new password must be different from the current one',);
        }

        const hashedPassword = await bcrypt.hash(dto.newPassword, 12);

        user.password_hash = hashedPassword;

        await this.usersRepository.save(user);
    }

    async changeEmail(id: string, dto: ChangeEmailDto): Promise<void> {
        const user = await this.findById(id);

        if(dto.currentEmail !== user.email) {
             throw new BadRequestException('Current email is incorrect');
        }

        if(dto.currentEmail == dto.newEmail) {
            throw new BadRequestException('Current email cannot be your new email');
        }

        const existingEmail = await this.findByEmail(dto.newEmail);

        if (existingEmail && existingEmail.id !== id) {
            throw new ConflictException('Email already in use');
        }

        user.email = dto.newEmail;

        await this.usersRepository.save(user)


    }

    async activateUser(id: string): Promise<void> {
        const user = await this.findById(id);

        if (user.status === 'ACTIVE') {
            throw new BadRequestException('Account already activated');
        }

        user.status = 'ACTIVE';

        await this.usersRepository.save(user);
    }


    async findByIdAndCheckSuspension(id: string): Promise<User> {
        const user = await this.findById(id);

        if (
            user.status === 'SUSPENDED' &&
            user.suspendedUntil !== null &&
            user.suspendedUntil !== undefined &&
            new Date() >= new Date(user.suspendedUntil)
        ) {
            user.status = 'ACTIVE';
            user.suspendedUntil = null;
            user.suspensionReason = null;

            await this.usersRepository.save(user);
        }

        return user;
    }



    private handleUniqueViolation(error: unknown): void {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === '23505'
        ) {
            throw new ConflictException(
                'Email or username already in use',
            );
        }
    }
}



