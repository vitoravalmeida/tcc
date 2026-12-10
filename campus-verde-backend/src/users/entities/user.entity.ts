import { Exclude } from 'class-transformer';

import { CampusCourse } from '../enums/campus-course.enum';

import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    username: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    email: string;

    @Exclude()
    @Column({ type: 'varchar', length: 255 })
    password_hash: string;

    @Column({ type: 'text', nullable: true })
    course: CampusCourse | null;


    @Column({ type: 'varchar', length: 20, default: UserRole.USER })
    role: string;

    @Column({ type: 'varchar', length: 20, default: UserStatus.PENDING })
    status: string;

    @Column({ name: 'avatar_url', type: 'text', nullable: true })
    avatarUrl: string | null;

    @Column({ name: 'suspended_until', type: 'timestamptz', nullable: true, })
    suspendedUntil: Date | null;

    @Column({ name: 'suspension_reason', type: 'text', nullable: true, })
    suspensionReason: string | null;


    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}