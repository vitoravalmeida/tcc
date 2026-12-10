
import { CheckCircle2, ListTodo, Trophy } from "lucide-react";

import type { Mission } from "../../types/Mission";
import type { SubmissionResponse } from "../../types/SubmissionResponse";

import { SubmissionStatus } from "../../constants/SubmissionStatus";

interface DashboardStatsProps {
    missions: Mission[];
    submissions: SubmissionResponse[];
}

export default function DashboardStats({ missions, submissions, }: DashboardStatsProps) {

    // IDs das missões da campanha atual
    const missionIds = new Set( missions.map((mission) => mission.id) );

    // Submissões aprovadas das missões carregadas
    const approvedSubmissions = submissions.filter(
        (submission) =>
            submission.status === SubmissionStatus.APPROVED &&
            missionIds.has(submission.missionId)
    );

    // Quantidade de missões distintas concluídas
    const completedMissions = new Set(
        approvedSubmissions.map((submission) => submission.missionId)
    ).size;

    // Total de pontos conquistados
    const totalPoints = approvedSubmissions.reduce(
        (total, submission) => total + submission.pointsAwarded,
        0
    );

    const stats = [
        {
            label: "Missões carregadas",
            value: missions.length,
            icon: ListTodo,
        },
        {
            label: "Missões concluídas",
            value: completedMissions,
            icon: CheckCircle2,
        },
        {
            label: "Pontos acumulados",
            value: totalPoints,
            icon: Trophy,
        },
    ];

    return (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.label}
                        className="rounded-xl bg-white p-5 shadow-sm"
                    >
                        <Icon
                            size={25}
                            className="mb-3 text-primary"
                        />

                        <p className="text-2xl font-bold text-text-primary">
                            {stat.value}
                        </p>

                        <p className="text-sm text-text-secondary">
                            {stat.label}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
