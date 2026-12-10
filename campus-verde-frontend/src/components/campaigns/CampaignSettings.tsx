
import { Flag, RotateCcw, Trash2 } from "lucide-react";

interface CampaignSettingsProps {
    status: string;
    loading: boolean;
    onFinish: () => void;
    onActivate: () => void;
    onDelete: () => void;
    onDeactivate: () => void;
    readOnly?: boolean;
}

export default function CampaignSettings({
    status,
    loading,
    onFinish,
    onActivate,
    onDeactivate,
    onDelete,
    readOnly = false,
}: CampaignSettingsProps) {
    const isActive = status === "ACTIVE";
    const isFinished = status === "FINISHED";
    const isInactive = status === "INACTIVE";

    return (
        <div className="space-y-6 rounded-2xl bg-white p-6 shadow-md sm:p-8">
            <div>
                <h2 className="text-xl font-semibold text-text-primary">
                    Configurações da campanha
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                    Gerencie o status e as ações da campanha.
                </p>
            </div>

            <div className="space-y-3 rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-text-primary">
                    Status da campanha
                </h3>

                <p className="text-sm text-text-secondary">
                    Status atual: {status}
                </p>

                {!readOnly && isActive && (
                    <button
                        type="button"
                        onClick={onFinish}
                        disabled={loading}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-amber-600 px-4 py-2 font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                    >
                        <Flag size={18} />
                        Finalizar campanha
                    </button>
                )}

                {readOnly && isActive && (
                    <button
                        type="button"
                        onClick={onDeactivate}
                        disabled={loading}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-amber-600 px-4 py-2 font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                    >
                        <Flag size={18} />
                        Desativar campanha
                    </button>
                )}

                {((!readOnly && isFinished) || (readOnly && isInactive)) && (
                    <button
                        type="button"
                        onClick={onActivate}
                        disabled={loading}
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-50"
                    >
                        <RotateCcw size={18} />
                        Reativar campanha
                    </button>
                )}
            </div>

            <div className="space-y-3 rounded-xl border border-red-200 p-5">
                <h3 className="font-semibold text-red-700">
                    Zona de perigo
                </h3>

                <p className="text-sm text-text-secondary">
                    A exclusão da campanha é permanente.
                </p>

                <button
                    type="button"
                    onClick={onDelete}
                    disabled={loading}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                    <Trash2 size={18} />
                    Excluir campanha
                </button>
            </div>
        </div>
    );
}
