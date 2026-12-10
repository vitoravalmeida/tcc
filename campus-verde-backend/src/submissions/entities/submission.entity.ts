
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Mission } from '../../missions/entities/mission.entity';
import { SubmissionStatus } from '../enums/submission-status.enum';

@Entity('submissions')
export class Submission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE', })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ name: 'user_id', type: 'uuid' })
    userId: string;

    @ManyToOne(() => Mission, { nullable: false, onDelete: 'CASCADE', })
    @JoinColumn({ name: 'mission_id' })
    mission: Mission;

    @Column({ name: 'mission_id', type: 'uuid' })
    missionId: string;

    @Column({ type: 'varchar', length: 20, default: SubmissionStatus.PENDING, })
    status: SubmissionStatus;

    @Column({ name: 'points_awarded', type: 'int', default: 0, })
    pointsAwarded: number;

    @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true, })
    @JoinColumn({ name: 'reviewed_by', })
    reviewedBy: User | null;

    @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
    reviewedById: string | null;

    @Column({ name: 'review_comment', type: 'text', nullable: true, })
    reviewComment: string | null;

    @Column({ name: 'participant_comment', type: 'text', nullable: true, })
    participantComment: string | null;

    @Column({ name: 'evidence_url', type: 'text', })
    evidenceUrl: string;

    @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
    reviewedAt: Date | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz', })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', })
    updatedAt: Date;
}
