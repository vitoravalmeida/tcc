
import { useState } from "react";
import { X, CheckCircle2, XCircle } from "lucide-react";

import Button from "../ui/Button";
import { getFileUrl } from "../../utils/fileUrl";
import { SubmissionStatus } from "../../constants/SubmissionStatus";
import type { SubmissionResponse } from "../../types/SubmissionResponse";

import type { SubmissionReview } from "../../types/SubmissionReview";

interface ReviewSubmissionModalProps {
    submission: SubmissionResponse;
    onClose: () => void;
    onSubmit: (review: SubmissionReview) => Promise<void>;
}

export default function ReviewSubmissionModal({
    submission,
    onClose,
    onSubmit,
}: ReviewSubmissionModalProps) {
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleReview(status: SubmissionReview["status"]) {
        if (saving) return;

        if (
            status === SubmissionStatus.REJECTED &&
            !comment.trim()
        ) {
            setError("Review comment is required for rejection.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await onSubmit({
                status,
                reviewComment: comment.trim(),
            });

            onClose();
        } catch (err) {
            console.error(err);
            setError("Unable to review submission.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="review-title"
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            >
                {/* Cabeçalho */}
                <div className="mb-6 flex items-center justify-between">
                    <h2
                        id="review-title"
                        className="text-xl font-semibold text-text-primary"
                    >
                        Avaliar evidência
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close dialog"
                        className="cursor-pointer text-text-secondary hover:text-text-primary"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Informações da missão */}
                <div className="mb-5 rounded-xl bg-secondary p-4">
                    <p className="text-xs font-medium text-text-secondary">
                        MISSÃO
                    </p>

                    <h3 className="mt-1 font-semibold text-text-primary">
                        {submission.missionTitle ?? "Missão"}
                    </h3>

                    <p className="mt-2 text-sm text-text-secondary">
                        Participante: {submission.username ?? "Participante"}
                    </p>
                </div>

                {/* Evidência */}
                <div className="mb-5 space-y-2">
                    <h3 className="text-sm font-medium text-text-primary">
                        Evidência enviada
                    </h3>

                    {submission.evidenceUrl ? (
                        <img
                            src={getFileUrl(submission.evidenceUrl)}
                            alt="Mission evidence"
                            className="max-h-64 w-full rounded-xl border border-gray-200 object-contain"
                        />
                    ) : (
                        <p className="rounded-lg bg-secondary p-4 text-sm text-text-secondary">
                            No evidence available.
                        </p>
                    )}
                </div>

                {/* Comentário do participante */}
                <div className="mb-5 space-y-2">
                    <h3 className="text-sm font-medium text-text-primary">
                        Comentário do participante
                    </h3>

                    <p className="rounded-lg bg-secondary p-4 text-sm text-text-secondary">
                        {submission.participantComment ||
                            "O participante não deixou comentário"}
                    </p>
                </div>

                {/* Motivo da avaliação */}
                <div className="mb-6 space-y-2">
                    <label
                        htmlFor="review-comment"
                        className="text-sm font-medium text-text-primary"
                    >
                        Motivo da avaliação
                    </label>

                    <textarea
                        id="review-comment"
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        maxLength={1000}
                        rows={3}
                        disabled={saving}
                        placeholder="Informe o motivo da avaliação..."
                        className="w-full resize-none rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-primary"
                    />

                    <p className="text-xs text-text-secondary">
                        Obrigatório para recusar. Opcional para aprovar.
                    </p>
                </div>

                {/* Erro */}
                {error && (
                    <p role="alert" className="mb-4 text-sm text-danger">
                        {error}
                    </p>
                )}

                {/* Ações */}
                <div className="grid grid-cols-2 gap-3 border-t border-gray-200 pt-5">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleReview(SubmissionStatus.REJECTED)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <XCircle size={18} />
                        Recusar
                    </button>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleReview(SubmissionStatus.APPROVED)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <CheckCircle2 size={18} />
                        {saving ? "Salvando..." : "Aprovar"}
                    </button>
                </div>
            </div>
        </div>
    );
}
