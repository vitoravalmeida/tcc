
import { useState, useEffect } from "react";
import { FolderHeart, Plus, UsersRound } from "lucide-react";
import { useNavigate, Link } from "react-router";

import CampaignCard from "../../components/campaigns/CampaignCard";
import CampaignFilters from "../../components/campaigns/CampaignFilters";
import Button from "../../components/ui/Button";

import { useAuth } from "../../components/Context/AuthContext";
import { CampaignStatus } from "../../types/Campaign";
import { getPaginatedCampaigns, getMyCampaigns, CAMPAIGNS_PER_PAGE, searchCampaigns } from "../../services/campaignService";
import Pagination from "../../components/ui/Pagination";
import type { CampaignFromApi } from "../../services/campaignService";
import { getMyParticipations, CAMPAIGN_PARTICIPANTS_PER_PAGE } from "../../services/campaignParticipantService";
import type { CampaignOrder } from "../../types/CampaignOrder";

export default function Campaigns() {
    const { isAuthenticated, user } = useAuth();

    const navigate = useNavigate();

    // Estados das campanhas
    const [campaigns, setCampaigns] = useState<CampaignFromApi[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Estados dos filtros
    const [search, setSearch] = useState("");
    const [theme, setTheme] = useState("all");
    const [participation, setParticipation] = useState("all");
    const [order, setOrder] = useState<CampaignOrder>("default");

    // Estados de paginação
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [showCreatedCampaigns, setShowCreatedCampaigns] = useState(false);



    useEffect(() => {
        let cancelled = false;

        async function loadCampaigns() {
            setLoading(true);
            setError("");

            try {
                const scope = showCreatedCampaigns
                    ? "created"
                    : participation === "joined"
                        ? "joined"
                        : "active";

                const response = await searchCampaigns({
                    page: currentPage,
                    limit: CAMPAIGNS_PER_PAGE,
                    search,
                    theme,
                    scope,
                    order,
                });

                if (!cancelled) {
                    setCampaigns(response.data);
                    setTotalPages(response.totalPages);
                }
            } catch (error) {

                if (!cancelled) {
                    setCampaigns([]);
                    setTotalPages(1);
                    setError("Unable to load campaigns.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadCampaigns();

        return () => {
            cancelled = true;
        };
    }, [currentPage, participation, isAuthenticated, showCreatedCampaigns, search, theme, order]);



    function clearFilters() {
        setSearch("");
        setTheme("all");
        setParticipation("all");
        setShowCreatedCampaigns(false);
        setOrder("default");
        setCurrentPage(1);
    }

    function getImageUrl(photoFile?: string | null) {
        if (!photoFile) return undefined;

        return new URL(
            `/${photoFile.replace(/^\/+/, "")}`,
            import.meta.env.VITE_API_URL
        ).href;
    }

    function handleParticipationChange(value: string) {
        setParticipation(value);
        setShowCreatedCampaigns(false);
        setCurrentPage(1);
    }

    function handleSearchChange(value: string) {
        setSearch(value);
        setCurrentPage(1);
    }

    function handleThemeChange(value: string) {
        setTheme(value);
        setCurrentPage(1);
    }

    function handleOrderChange(value: CampaignOrder) {
        setOrder(value);
        setCurrentPage(1);
    }

    return (
        <section className="mx-auto w-full max-w-7xl px-6">

            {/* Título e botão */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold text-text-primary">
                    Campanhas Ativas
                </h1>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {isAuthenticated && (
                        <>
                            <Button
                                type="button"
                                variant={showCreatedCampaigns ? "outline" : "primary"}
                                className="gap-2"
                                onClick={() => {
                                    setShowCreatedCampaigns(!showCreatedCampaigns);
                                    setParticipation("all");
                                    setCurrentPage(1);
                                }}
                            >
                                <FolderHeart size={20} />
                                {showCreatedCampaigns
                                    ? "Ver todas as campanhas"
                                    : "Ver campanhas que criei"}
                            </Button>

                            <Button
                                type="button"
                                variant={"primary"}
                                className="gap-2"
                                onClick={() => navigate("/campanhas/criar")}
                            >
                                <Plus size={20} />
                                Criar campanha
                            </Button>
                        </>
                    )}
                </div>

            </div>

            {/* Filtros */}
            <CampaignFilters
                search={search}
                theme={theme}
                participation={participation}
                order={order}
                isAuthenticated={isAuthenticated}
                onSearchChange={handleSearchChange}
                onThemeChange={handleThemeChange}
                onOrderChange={handleOrderChange}
                onParticipationChange={handleParticipationChange}
                onClearFilters={clearFilters}
            />

            {/* Listagem das campanhas */}
            {loading ? (
                <p className="py-10 text-center text-text-secondary">
                    Carregando campanhas...
                </p>
            ) : error ? (
                <p role="alert" className="py-10 text-center text-danger">
                    {error}
                </p>
            ) : campaigns.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {campaigns.map((campaign) => (
                        <CampaignCard
                            key={campaign.id}
                            title={campaign.title}
                            description={campaign.description}
                            imageUrl={getImageUrl(campaign.photoFile)}
                            participantsCount={campaign.participantsCount}
                            isActive={campaign.status === CampaignStatus.ACTIVE}
                            isOwner={isAuthenticated && user?.id === campaign.createdById}
                            onEdit={() => navigate(`/campanhas/${campaign.id}/editar`)}
                            onViewDetails={() => navigate(`/campanhas/${campaign.id}`)}
                        />
                    ))}
                </div>

            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <UsersRound
                        size={48}
                        className="mb-4 text-primary"
                    />

                    <h2 className="text-xl font-semibold text-text-primary">
                        {search.trim() || theme !== "all"
                            ? "Nenhuma campanha encontrada"
                            : showCreatedCampaigns
                                ? "Você ainda não criou nenhuma campanha"
                                : participation === "joined"
                                    ? "Você ainda não participa de nenhuma campanha"
                                    : "Nenhuma campanha encontrada"}
                    </h2>

                    <p className="mt-2 max-w-md text-text-secondary">
                        {participation === "joined"
                            ? "Explore as campanhas disponíveis e participe de iniciativas sustentáveis no nosso campus!"
                            : "Não encontramos campanhas com os filtros selecionados."}
                    </p>

                    {participation === "joined" && (
                        <Button
                            type="button"
                            variant="primary"
                            className="mt-6"
                            onClick={() => handleParticipationChange("all")}
                        >
                            Explorar campanhas
                        </Button>
                    )}
                </div>
            )}



            {!loading && !error && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    ariaLabel="Paginação de campanhas"
                />
            )}
        </section>
    );
}
