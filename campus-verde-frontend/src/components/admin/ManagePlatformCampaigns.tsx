
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Eye, PauseCircle, RotateCcw, Trash2 } from "lucide-react";

import Button from "../ui/Button";
import Pagination from "../ui/Pagination";
import ConfirmDeleteModal from "../ui/ConfirmDeleteModal";

import {
    getAdminCampaigns,
    deactivateAdminCampaign,
    reactivateAdminCampaign,
    deleteAdminCampaign,
} from "../../services/platformAdminService";

import type { AdminCampaign } from "../../types/AdminCampaign";

export default function ManagePlatformCampaigns() {
    const navigate = useNavigate();
    const [campaigns, setCampaigns] = useState<AdminCampaign[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [campaignToDelete, setCampaignToDelete] =
        useState<AdminCampaign | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function loadCampaigns() {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminCampaigns(page, 10);

                if (cancelled) return;

                setCampaigns(response.data);
                setTotal(response.total);
                setTotalPages(response.totalPages);
            } catch (err) {
                console.error(err);

                if (!cancelled) {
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
    }, [page, refreshKey]);

    async function handleChangeStatus(campaign: AdminCampaign) {
        if (savingId) return;

        const isActive = campaign.status === "ACTIVE";

        try {
            setSavingId(campaign.id);
            setError("");

            if (isActive) {
                await deactivateAdminCampaign(campaign.id);
            } else if (campaign.status === "INACTIVE") {
                await reactivateAdminCampaign(campaign.id);
            } else {
                return;
            }

            setRefreshKey((previous) => previous + 1);
        } catch (err) {
            console.error(err);
            setError("Unable to update campaign status.");
        } finally {
            setSavingId(null);
        }
    }

    async function handleDelete() {
        if (!campaignToDelete || savingId) return;

        try {
            setSavingId(campaignToDelete.id);
            setError("");

            await deleteAdminCampaign(campaignToDelete.id);

            setCampaignToDelete(null);

            if (campaigns.length === 1 && page > 1) {
                setPage((previous) => previous - 1);
            } else {
                setRefreshKey((previous) => previous + 1);
            }
        } catch (err) {
            console.error(err);
            setError("Unable to delete campaign.");
        } finally {
            setSavingId(null);
        }
    }

    return (
        <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-text-primary">
                    Gerenciar campanhas
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                    {total} campanhas cadastradas na plataforma.
                </p>
            </div>

            {error && (
                <p role="alert" className="mb-4 text-sm text-danger">
                    {error}
                </p>
            )}

            {loading ? (
                <p className="py-6 text-center text-text-secondary">
                    Carregando campanhas...
                </p>
            ) : campaigns.length === 0 ? (
                <p className="py-6 text-center text-text-secondary">
                    Nenhuma campanha cadastrada.
                </p>
            ) : (
                <div className="space-y-4">
                    {campaigns.map((campaign) => (
                        <div
                            key={campaign.id}
                            className="rounded-xl border border-gray-200 p-4"
                        >
                            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold text-text-primary">
                                        {campaign.title}
                                    </h3>

                                    <p className="mt-1 text-sm text-text-secondary">
                                        Criada por: {campaign.createdByUsername}
                                    </p>
                                </div>

                                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
                                    {campaign.status === "ACTIVE"
                                        ? "Ativa"
                                        : campaign.status === "INACTIVE"
                                            ? "Inativa"
                                            : "Finalizada"}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    onClick={() => navigate(`/admin/campanhas/${campaign.id}`)}
                                    className="gap-2"
                                >
                                    <Eye size={16} />
                                    Visualizar Campanha
                                </Button>

                                {campaign.status !== "FINISHED" && (

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={savingId !== null}
                                        onClick={() => handleChangeStatus(campaign)}
                                        className="gap-2"
                                    >
                                        {campaign.status === "ACTIVE" ? (
                                            <>
                                                <PauseCircle size={16} />
                                                Desativar
                                            </>
                                        ) : (
                                            <>
                                                <RotateCcw size={16} />
                                                Reativar
                                            </>
                                        )}
                                    </Button>
                                )}

                                <Button
                                    type="button"
                                    variant="danger"
                                    size="sm"
                                    disabled={savingId !== null}
                                    onClick={() => setCampaignToDelete(campaign)}
                                    className="gap-2"
                                >
                                    <Trash2 size={16} />
                                    Excluir
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && totalPages > 1 && (
                <div className="mt-6">
                    <Pagination
                        currentPage={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                        ariaLabel="Paginação de campanhas"
                    />
                </div>
            )}

            <ConfirmDeleteModal
                isOpen={campaignToDelete !== null}
                onClose={() => setCampaignToDelete(null)}
                onConfirm={handleDelete}
                loading={savingId !== null}
                title="Excluir campanha?"
                message={`Tem certeza de que deseja excluir a campanha "${campaignToDelete?.title ?? ""}"? As missões, participações e evidências vinculadas também serão excluídas. Esta ação não pode ser desfeita.`}
            />
        </div>
    );
}
