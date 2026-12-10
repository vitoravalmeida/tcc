
import 'reflect-metadata';
import * as bcrypt from 'bcrypt';

import AppDataSource from './data-source';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';

async function seed() {
    try {
        await AppDataSource.initialize();

        const userRepository = AppDataSource.getRepository(User);

        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error('Admin environment variables are missing');
        }

        const existingAdmin = await userRepository.findOne({
            where: { email },
        });

        if (existingAdmin) {
            console.log('Admin user already exists');
            return;
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const admin = userRepository.create({
            name,
            username: 'admin',
            email,
            password_hash: passwordHash,
            role: UserRole.PLATFORM_ADMIN,
            status: 'ACTIVE',
            course: null,
            avatarUrl: null,
        });

        await userRepository.save(admin);

        console.log('Admin user created successfully');
    } catch (error) {
        console.error('Error creating admin user:', error);
        process.exitCode = 1;
    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
}

void seed();
