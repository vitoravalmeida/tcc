
import { Trophy } from "lucide-react";

import UserListItem from "../ui/UserListItem";
import type { RankingParticipant } from "../../types/Ranking";

interface CampaignRankingProps {
    participants: RankingParticipant[];
}

export default function CampaignRanking({
    participants,
}: CampaignRankingProps) {
    return (
        <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">

            {/* Cabeçalho */}
            <div className="mb-6 flex items-center gap-2">
                <Trophy size={22} className="text-primary" />

                <h2 className="text-xl font-semibold text-text-primary">
                    Ranking da campanha
                </h2>
            </div>

            {/* Participantes */}
            {participants.length === 0 ? (
                <p className="py-8 text-center text-text-secondary">
                    Nenhum participante no ranking.
                </p>
            ) : (
                <div className="space-y-3">
                    {participants.map((participant) => (
                        <div
                            key={participant.userId}
                            className="flex items-center gap-3"
                        >
                            {/* Posição */}
                            <span className="w-8 shrink-0 text-center font-semibold text-text-secondary">
                                {participant.position}º
                            </span>

                            {/* Dados do participante */}
                            <UserListItem
                                username={participant.userUsername}
                                course={participant.userCourse}
                                photoUrl={participant.userAvatarUrl}
                                className="min-w-0 flex-1"
                                action={
                                    <div className="text-right">
                                        <p className="font-bold text-primary">
                                            {participant.totalPoints}
                                        </p>

                                        <p className="text-xs text-text-secondary">
                                            pontos
                                        </p>
                                    </div>
                                }
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
