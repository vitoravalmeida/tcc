export interface RankingParticipant {
    position: number;
    userId: string;
    userUsername: string;
    userCourse: string | null;
    userAvatarUrl: string | null;
    totalPoints: number;
}

export interface PaginatedRankingResponse {
    data: RankingParticipant[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}