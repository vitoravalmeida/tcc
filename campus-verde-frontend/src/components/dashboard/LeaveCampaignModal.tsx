
import { useState } from "react";
import { LogOut, X } from "lucide-react";

import Button from "../ui/Button";
import { leaveCampaign } from "../../services/campaignParticipantService";

interface LeaveCampaignModalProps {
    campaignId: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function LeaveCampaignModal({
    campaignId,
    onClose,
    onSuccess,
}: LeaveCampaignModalProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLeave() {
        try {
            setLoading(true);
            setError("");

            await leaveCampaign(campaignId);

            onSuccess();
        } catch (err) {
            console.error(err);
            setError("Unable to leave campaign.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="leave-campaign-title"
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
                {/* Cabeçalho */}
                <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <LogOut size={24} className="text-danger" />

                        <h2
                            id="leave-campaign-title"
                            className="text-xl font-semibold text-text-primary"
                        >
                            Sair da campanha?
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Fechar"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Mensagem */}
                <p className="mb-3 text-text-secondary">
                    Você tem certeza de que deseja sair desta campanha?
                </p>

                <p className="mb-6 text-sm text-text-secondary">
                    Você deixará de participar das missões e não aparecerá
                    mais no ranking. Seus pontos e seu progresso serão
                    preservados caso decida voltar.
                </p>

                {/* Erro */}
                {error && (
                    <p role="alert" className="mb-4 text-sm text-danger">
                        {error}
                    </p>
                )}

                {/* Ações */}
                <div className="flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="button"
                        variant="primary"
                        onClick={handleLeave}
                        disabled={loading}
                    >
                        <LogOut size={18} />
                        {loading ? "Saindo..." : "Sair da campanha"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
