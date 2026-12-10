
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, ListTodo, LogOut, Leaf, } from "lucide-react";

import Button from "../../components/ui/Button";
import { getCampaignById } from "../../services/campaignService";
import { getActiveCampaignMissions, MISSIONS_PER_PAGE, } from "../../services/missionsService";
import { checkCampaignParticipation } from "../../services/campaignParticipantService";
import CompleteMissionModal from "../../components/missions/CompleteMissionModal";

import type { Mission } from "../../types/Mission";

import { getMySubmissions } from "../../services/submissionService";
import type { SubmissionResponse } from "../../types/SubmissionResponse";
import MissionList from "../../components/dashboard/MissionList";

import DashboardStats from "../../components/dashboard/DashboardStats";

import CampaignRanking from "../../components/dashboard/CampaignRanking";
import { getCampaignRanking } from "../../services/gamificationService";
import type { RankingParticipant } from "../../types/Ranking";

import LeaveCampaignModal from "../../components/dashboard/LeaveCampaignModal";

type CampaignData = Awaited<ReturnType<typeof getCampaignById>>;

export default function CampaignDashboard() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [campaign, setCampaign] = useState<CampaignData | null>(null);
    const [missions, setMissions] = useState<Mission[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedMission, setSelectedMission] = useState<{ id: string; title: string; } | null>(null);
    const [submissions, setSubmissions] = useState<SubmissionResponse[]>([]);

    const [ranking, setRanking] = useState<RankingParticipant[]>([]);

    const [showLeaveModal, setShowLeaveModal] = useState(false);

    useEffect(() => {
        if (!id) {
            setError("Campaign ID is required.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function loadDashboard() {
            setLoading(true);
            setError("");

            try {
                const isParticipant = await checkCampaignParticipation(id!);

                if (cancelled) return;

                if (!isParticipant) {
                    setError("Você não é um participante dessa campanha.");
                    return;
                }

                const [campaignData, missionsResponse, submissionsResponse, rankingResponse,] = await Promise.all([
                    getCampaignById(id!),
                    getActiveCampaignMissions(id!, 1, MISSIONS_PER_PAGE),
                    getMySubmissions(1, 9),
                    getCampaignRanking(id!, 1, 9),
                ]);

                if (cancelled) return;

                setCampaign(campaignData);
                setMissions(missionsResponse.data);
                setSubmissions(submissionsResponse.data);
                setRanking(rankingResponse.data);
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setError("Unable to load campaign dashboard.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadDashboard();

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return (
            <p className="py-12 text-center text-text-secondary">
                Carregando campanha...
            </p>
        );
    }

    if (error || !campaign) {
        return (
            <section className="mx-auto max-w-5xl px-6 py-10">
                <p role="alert" className="text-danger">
                    {error || "Campaign not found."}
                </p>

                <Button
                    variant="outline"
                    onClick={() => navigate(`/campanhas/${id}`)}
                    className="mt-5"
                >
                    Voltar
                </Button>
            </section>
        );
    }

    return (
        <section className="mx-auto w-full max-w-6xl px-6 py-8">

            {/* Voltar */}
            <button
                type="button"
                onClick={() => navigate(`/campanhas/${id}`)}
                className="mb-6 flex cursor-pointer items-center gap-2 text-sm text-primary hover:underline"
            >
                <ArrowLeft size={18} />
                Voltar para detalhes
            </button>

            {/* Cabeçalho */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                        <Leaf size={28} />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold text-text-primary">
                            {campaign.title}
                        </h1>

                        <p className="mt-1 text-text-secondary">
                            Acompanhe suas atividades na campanha.
                        </p>
                    </div>
                </div>

                {/* Botão sair da campanha*/}
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowLeaveModal(true)}
                    className="gap-2"
                >
                    <LogOut size={18} />
                    Sair da campanha
                </Button>
            </div>

            {/* Indicadores */}
            <DashboardStats
                missions={missions}
                submissions={submissions}
            />

            {/* Missões */}
            <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">

                <div className="mb-6 flex items-center gap-2">
                    <ListTodo size={22} className="text-primary" />

                    <h2 className="text-xl font-semibold text-text-primary">
                        Missões da campanha
                    </h2>
                </div>

                <MissionList
                    missions={missions}
                    submissions={submissions}
                    onSelectMission={(mission) =>
                        setSelectedMission({
                            id: mission.id,
                            title: mission.title,
                        })
                    }
                />

                {/* Ranking */}
                <div className="mt-8">
                    <CampaignRanking participants={ranking} />
                </div>
            </div>

            {selectedMission && (
                <CompleteMissionModal
                    missionId={selectedMission.id}
                    missionTitle={selectedMission.title}
                    onClose={() => setSelectedMission(null)}
                    onSuccess={async () => {
                        try {
                            const [submissionsResponse, rankingResponse] =
                                await Promise.all([
                                    getMySubmissions(1, 9),
                                    getCampaignRanking(id!, 1, 10),
                                ]);

                            setSubmissions(submissionsResponse.data);
                            setRanking(rankingResponse.data);
                        } catch (err) {
                            console.error(err);
                        }
                    }}
                />
            )}

            {showLeaveModal && id && (
                <LeaveCampaignModal
                    campaignId={id}
                    onClose={() => setShowLeaveModal(false)}
                    onSuccess={() => {
                        setShowLeaveModal(false);
                        navigate(`/campanhas/${id}`, { replace: true });
                    }}
                />
            )}

        </section>
    );
}
