import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { Campaign } from "../../campaigns/entities/campaign.entity";
import { User } from "../../users/entities/user.entity";
import { CampaignParticipantStatus } from "../enums/campaign-participant.enum";

@Entity('campaigns_participants')
@Unique(['userId', 'campaignId'])
export class CampaignsParticipant {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ name: 'user_id', type: 'uuid' })
    userId: string;

    @ManyToOne(() => Campaign, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'campaign_id' })
    campaign: Campaign;

    @Column({ name: 'campaign_id', type: 'uuid' })
    campaignId: string;

    @Column({ type: 'varchar', length: 20, default: CampaignParticipantStatus.ACTIVE })
    status: CampaignParticipantStatus;

    @CreateDateColumn({ name: 'joined_at' })
    joinedAt: Date;
}