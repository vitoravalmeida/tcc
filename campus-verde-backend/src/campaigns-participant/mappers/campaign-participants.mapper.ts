
import { CampaignsParticipant } from '../entities/campaigns-participant.entity';

export class CampaignParticipantMapper {
    
static toResponse(participant: CampaignsParticipant) {
    return {
        id: participant.id,
        userId: participant.userId,
        campaignId: participant.campaignId,
        username: participant.user.username,
        course: participant.user.course,
        avatarUrl: participant.user.avatarUrl,
        campaignName: participant.campaign.title,
        status: participant.status,
        joinedAt: participant.joinedAt,

        campaign: {
            id: participant.campaign.id,
            title: participant.campaign.title,
            description: participant.campaign.description,
            theme: participant.campaign.theme,
            photoFile: participant.campaign.photoFile,
            status: participant.campaign.status,
            startDate: participant.campaign.startDate,
            endDate: participant.campaign.endDate,
        },
    };
}


    static toResponseList(participants: CampaignsParticipant[]) {
        return participants.map(participant => this.toResponse(participant));
    }
}
