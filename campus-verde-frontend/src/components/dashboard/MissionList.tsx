import { Trophy } from "lucide-react";

import Button from "../ui/Button";

import type { Mission } from "../../types/Mission";
import type { SubmissionResponse } from "../../types/SubmissionResponse";

import { SubmissionStatus } from "../../constants/SubmissionStatus";

interface MissionListProps {
    missions: Mission[];
    submissions: SubmissionResponse[];
    onSelectMission: (mission: Mission) => void;
}

export default function MissionList({ missions, submissions, onSelectMission, }: MissionListProps) {
    if (missions.length === 0) {
        return (
            <p className="py-8 text-center text-text-secondary">
                Nenhuma missão disponível.
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {missions.map((mission) => {
                const missionSubmissions = submissions.filter(
                    (submission) => submission.missionId === mission.id
                );

                const submission =
                    missionSubmissions.find(
                        (item) => item.status === SubmissionStatus.APPROVED
                    ) ??
                    missionSubmissions.find(
                        (item) => item.status === SubmissionStatus.PENDING
                    ) ??
                    missionSubmissions[0];

                return (
                    <article
                        key={mission.id}
                        className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div>
                            <h3 className="font-semibold text-text-primary">
                                {mission.title}
                            </h3>

                            <p className="mt-2 text-sm text-text-secondary">
                                {mission.description}
                            </p>

                            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-primary">
                                <Trophy size={17} />
                                {mission.points} pontos
                            </p>
                        </div>

                        {submission?.status === SubmissionStatus.APPROVED ? (
                            <span className="font-medium text-green-600">
                                Missão concluída
                            </span>
                        ) : submission?.status === SubmissionStatus.PENDING ? (
                            <span className="font-medium text-amber-600">
                                Aguardando avaliação
                            </span>
                        ) : (
                            <Button
                                type="button"
                                onClick={() => onSelectMission(mission)}
                            >
                                {submission?.status === SubmissionStatus.REJECTED
                                    ? "Tentar novamente"
                                    : "Realizar missão"}
                            </Button>
                        )}
                    </article>
                );
            })}
        </div>
    );
}