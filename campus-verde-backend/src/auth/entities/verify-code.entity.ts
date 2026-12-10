
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';
import { VerifyCodeType } from '../enums/verify-code-type.enum';

@Entity('verify_codes')
export class VerifyCode {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'code_hash', type: 'varchar', length: 255, })
  codeHash: string;

  @Column({ type: 'enum', enum: VerifyCodeType, enumName: 'verify_code_type_enum', })
  type: VerifyCodeType;

  @Column({ name: 'expires_at', type: 'timestamptz', })
  expiresAt: Date;

  @Column({ name: 'used_at', type: 'timestamptz', nullable: true, })
  usedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', })
  createdAt: Date;
}
