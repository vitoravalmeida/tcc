import { api } from "../../services/api";
import ErrorMessage from "../../components/ui/ErrorMessage";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, CalendarDays, Users, ListTodo, Tag, Trophy, Leaf, } from "lucide-react";

import Button from "../../components/ui/Button";
import { getCampaignById, } from "../../services/campaignService";


import { joinCampaign, checkCampaignParticipation } from "../../services/campaignParticipantService";
import { campaignErrors } from "../../constants/ErrorTranslate";

type CampaignDetailsData = Awaited<
    ReturnType<typeof getCampaignById>
>;

export default function CampaignDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [campaign, setCampaign] =
        useState<CampaignDetailsData | null>(null);

    const [missionsCount, setMissionsCount] =
        useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [joining, setJoining] = useState(false);
    const [joinError, setJoinError] = useState("");

    const [isParticipant, setIsParticipant] = useState(false);
    const [checkingParticipation, setCheckingParticipation] = useState(true);


    useEffect(() => {
        if (!id) {
            setError("Campaign ID is required.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function loadCampaign() {
            setLoading(true);
            setError("");
            setMissionsCount(null);

            try {
                const data = await getCampaignById(id!);

                if (cancelled) return;

                setCampaign(data);

                // Consulta o total de missões de campanhas ativas
                if (data.status === "ACTIVE") {
                    try {
                        const response = await api.get<{
                            total: number;
                        }>(
                            `/missions/campaign/${id}/active`,
                            { params: { page: 1, limit: 1 } }
                        );

                        if (!cancelled) {
                            setMissionsCount(response.data.total);
                        }
                    } catch (err) {
                        console.error(err);
                    }
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setError("Unable to load campaign.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadCampaign();

        return () => {
            cancelled = true;
        };
    }, [id]);


    useEffect(() => {
        if (!id) return;

        let cancelled = false;

        async function checkParticipation() {
            setCheckingParticipation(true);

            try {
                const result = await checkCampaignParticipation(id!);

                if (!cancelled) {
                    setIsParticipant(result);
                }
            } catch (err) {
                console.error(err);
            } finally {
                if (!cancelled) {
                    setCheckingParticipation(false);
                }
            }
        }

        void checkParticipation();

        return () => {
            cancelled = true;
        };
    }, [id]);

    function formatDate(date: string) {
        return new Intl.DateTimeFormat("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        }).format(new Date(date));
    }

    function getImageUrl(photoFile?: string | null) {
        if (!photoFile) return null;

        return new URL(
            `/${photoFile.replace(/^\/+/, "")}`,
            import.meta.env.VITE_API_URL
        ).href;
    }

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
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/campanhas")}
                    className="mt-5"
                >
                    Voltar para campanhas
                </Button>
            </section>
        );
    }




    const imageUrl = getImageUrl(campaign.photoFile);



    async function handleJoinCampaign() {
        if (!id || joining) return;

        try {
            setJoining(true);
            setJoinError("");

            await joinCampaign(id);

            setIsParticipant(true);

            const updatedCampaign = await getCampaignById(id);
            setCampaign(updatedCampaign);

        } catch (err) {
            setJoinError(
                getApiErrorMessage(
                    err,
                    "Não foi possível participar da campanha.",
                    campaignErrors
                )
            );
        } finally {
            setJoining(false);
        }
    }

    function handleCampaignAction() {
        if (!id || joining || checkingParticipation) return;

        if (isParticipant) {
            navigate(`/campanhas/${id}/painel`);
            return;
        }

        void handleJoinCampaign();
    }

    return (
        <section className="mx-auto w-full max-w-6xl px-6 py-8">

            {/* Voltar */}
            <button
                type="button"
                onClick={() => navigate("/campanhas")}
                className="mb-6 flex cursor-pointer items-center gap-2 text-sm text-primary hover:underline"
            >
                <ArrowLeft size={18} />
                Voltar para campanhas
            </button>

            {/* Card principal */}
            <div className="grid overflow-hidden rounded-3xl bg-white shadow-md md:grid-cols-2">

                {/* Imagem */}
                <div className="min-h-72 bg-secondary md:min-h-[460px]">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={campaign.title}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full min-h-72 items-center justify-center text-primary">
                            <Leaf size={70} />
                        </div>
                    )}
                </div>

                {/* Informações */}
                <div className="flex flex-col p-6 sm:p-8">

                    {/* Título e status */}
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <h1 className="text-2xl font-bold text-text-primary">
                            {campaign.title}
                        </h1>

                        <span className="rounded-full border border-primary px-3 py-1 text-xs font-medium text-primary">
                            {campaign.status === "ACTIVE"
                                ? "Em andamento"
                                : campaign.status}
                        </span>
                    </div>

                    {/* Período */}
                    <div className="mb-5 flex items-center gap-2 text-sm text-text-secondary">
                        <CalendarDays
                            size={18}
                            className="text-primary"
                        />
                        <span>
                            {formatDate(campaign.startDate)}
                            {" até "}
                            {formatDate(campaign.endDate)}
                        </span>
                    </div>

                    {/* Descrição */}
                    <p className="mb-6 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                        {campaign.description}
                    </p>

                    {/* Indicadores */}
                    <div className="space-y-4">

                        <div className="flex items-center gap-3">
                            <Users
                                size={20}
                                className="shrink-0 text-primary"
                            />

                            <p className="text-sm text-text-primary">
                                <strong>Total de participantes:</strong>{" "}
                                {campaign.participantsCount ?? "—"}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <ListTodo
                                size={20}
                                className="shrink-0 text-primary"
                            />

                            <p className="text-sm text-text-primary">
                                <strong>Total de missões:</strong>{" "}
                                {missionsCount ?? "—"}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <Tag
                                size={20}
                                className="shrink-0 text-primary"
                            />

                            <p className="text-sm text-text-primary">
                                <strong>Categoria:</strong>{" "}
                                {campaign.theme}
                            </p>
                        </div>

                        {campaign.prizeDescription && (
                            <div className="flex items-start gap-3">
                                <Trophy
                                    size={20}
                                    className="shrink-0 text-primary"
                                />

                                <p className="text-sm text-text-primary">
                                    <strong>Premiação:</strong>{" "}
                                    {campaign.prizeDescription}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Área de participação */}
                    <div className="mt-auto pt-8">
                        <Button
                            type="button"
                            variant="primary"
                            className="w-full"
                            onClick={handleCampaignAction}
                            disabled={
                                joining ||
                                checkingParticipation ||
                                campaign.status !== "ACTIVE"
                            }
                        >
                            {checkingParticipation
                                ? "Verificando participação..."
                                : joining
                                    ? "Participando..."
                                    : isParticipant
                                        ? "Ir para a campanha"
                                        : "Participar da campanha"}
                        </Button>

                        <ErrorMessage message={joinError} className="mt-3" />
                    </div>
                </div>
            </div>
        </section>
    );
}
