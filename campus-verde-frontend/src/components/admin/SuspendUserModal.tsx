
import { useState } from "react";
import { Ban, X } from "lucide-react";

import Button from "../ui/Button";
import type {
    SuspendUserData,
    SuspensionDuration,
} from "../../services/platformAdminService";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";

interface SuspendUserModalProps {
    username: string;
    loading: boolean;
    onClose: () => void;
    onConfirm: (data: SuspendUserData) => Promise<void>;
}

export default function SuspendUserModal({
    username,
    loading,
    onClose,
    onConfirm,
}: SuspendUserModalProps) {
    const [duration, setDuration] =
        useState<SuspensionDuration>("24_HOURS");

    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!reason.trim()) {
            setError("Suspension reason is required.");
            return;
        }

        try {
            setError("");

            await onConfirm({
                duration,
                reason: reason.trim(),
            });
        } catch (err) {
            console.error(err);
            setError("Unable to suspend user.");
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="suspend-user-title"
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Ban size={24} className="text-danger" />

                        <h2
                            id="suspend-user-title"
                            className="text-xl font-semibold text-text-primary"
                        >
                            Suspender usuário
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Fechar"
                        className="cursor-pointer text-text-secondary"
                    >
                        <X size={22} />
                    </button>
                </div>

                <p className="mb-6 text-sm text-text-secondary">
                    Você está suspendendo o usuário{" "}
                    <strong>{username}</strong>.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label
                            htmlFor="suspension-duration"
                            className="text-sm font-medium text-text-primary"
                        >
                            Duração da suspensão
                        </label>

                        <div className="space-y-2">
                            <label
                                htmlFor="suspension-duration"
                                className="text-sm font-medium text-text-primary"
                            >
                                Duração da suspensão
                            </label>

                            <Select
                                id="suspension-duration"
                                value={duration}
                                disabled={loading}
                                onChange={(event) =>
                                    setDuration(event.target.value as SuspensionDuration)
                                }
                            >
                                <option value="24_HOURS">24 horas</option>
                                <option value="7_DAYS">7 dias</option>
                                <option value="PERMANENT">Permanente</option>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="suspension-reason"
                            className="text-sm font-medium text-text-primary"
                        >
                            Motivo da suspensão *
                        </label>

                        <Textarea
                            id="suspension-reason"
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                            disabled={loading}
                            maxLength={1000}
                            rows={4}
                            placeholder="Descreva o motivo da suspensão..."
                        />

                        <p className="text-right text-xs text-text-secondary">
                            {reason.length}/1000
                        </p>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-danger">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="danger"
                            size="md"
                            disabled={loading || !reason.trim()}
                        >
                            {loading ? "Suspendendo..." : "Suspender usuário"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
