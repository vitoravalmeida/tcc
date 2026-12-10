
import { User } from '../../users/entities/user.entity';
import { Themes } from '../enums/themes.enum';
import { CampaignStatus } from '../enums/campaign-status.enum';
import {
    Column,
    CreateDateColumn,
    JoinColumn,
    Entity,
    UpdateDateColumn,
    PrimaryGeneratedColumn,
    ManyToOne,
} from 'typeorm';

@Entity('campaigns')
export class Campaign {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'created_by_id' })
    createdBy: User;

    @Column({ name: 'created_by_id', type: 'uuid' })
    createdById: string;

    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Column({ type: 'text' })
    description: string;

    @Column({ type: 'text' })
    theme: Themes;

    @Column({ name: 'prize_description', type: 'text', nullable: true })
    prizeDescription: string | null;

    @Column({ name: 'photo_file', type: 'text' })
    photoFile: string;

    @Column({ type: 'varchar', length: 20, default: CampaignStatus.ACTIVE })
    status: CampaignStatus;

    @Column({ name: 'start_date', type: 'date' })
    startDate: Date;

    @Column({ name: 'end_date', type: 'date', default: () => 'CURRENT_DATE', })
    endDate: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
