
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { X, Upload, Send, UserRound } from "lucide-react";

import Button from "../ui/Button";
import { validateImage } from "../../utils/ImageValidation";
import { createSubmission } from "../../services/submissionService";

interface CompleteMissionModalProps {
    missionId: string;
    missionTitle: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CompleteMissionModal({
    missionId,
    missionTitle,
    onClose,
    onSuccess,
}: CompleteMissionModalProps) {
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [comment, setComment] = useState("");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!image) {
            setPreview(null);
            return;
        }

        const url = URL.createObjectURL(image);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [image]);

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        const validationError = validateImage(file, 5);

        if (validationError) {
            setError(validationError);
            event.target.value = "";
            return;
        }

        setImage(file);
        setError("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!image) {
            setError("Evidence is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const formData = new FormData();

            formData.append("missionId", missionId);
            formData.append("evidenceUrl", image);

            if (comment.trim()) {
                formData.append("participantComment", comment.trim());
            }

            await createSubmission(formData);

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError("Unable to submit mission evidence.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="presentation"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="complete-mission-title"
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            >
                {/* Cabeçalho */}
                <div className="mb-6 flex items-center justify-between">
                    <h2
                        id="complete-mission-title"
                        className="text-xl font-semibold text-text-primary"
                    >
                        Realizar missão
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Fechar"
                        className="text-text-secondary hover:text-text-primary"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Missão */}
                <div className="mb-6 rounded-xl bg-secondary p-4">
                    <p className="text-xs font-medium text-text-secondary">
                        MISSÃO
                    </p>

                    <h3 className="mt-1 font-semibold text-text-primary">
                        {missionTitle}
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Evidência */}
                    <div className="space-y-2">
                        <label
                            htmlFor="mission-evidence"
                            className="text-sm font-medium text-text-primary"
                        >
                            Evidência da missão *
                        </label>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={saving}
                            className="flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-300 p-6 hover:border-primary"
                        >
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Evidence preview"
                                    className="max-h-48 rounded-lg object-contain"
                                />
                            ) : (
                                <>
                                    <Upload size={32} className="mb-3 text-primary" />

                                    <span className="text-sm font-medium text-text-primary">
                                        Selecionar imagem
                                    </span>

                                    <span className="mt-1 text-xs text-text-secondary">
                                        JPG, PNG ou WebP — máximo de 5 MB
                                    </span>
                                </>
                            )}
                        </button>

                        <input
                            ref={fileInputRef}
                            id="mission-evidence"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="sr-only"
                            disabled={saving}
                        />
                    </div>

                    {/* Comentário */}
                    <div className="space-y-2">
                        <label
                            htmlFor="participant-comment"
                            className="text-sm font-medium text-text-primary"
                        >
                            Comentário (opcional)
                        </label>

                        <textarea
                            id="participant-comment"
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            maxLength={1000}
                            rows={4}
                            placeholder="Descreva como você realizou a missão..."
                            className="w-full resize-none rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-primary"
                        />

                        <p className="text-right text-xs text-text-secondary">
                            {comment.length}/1000
                        </p>
                    </div>

                    {/* Erro */}
                    {error && (
                        <p role="alert" className="text-sm text-danger">
                            {error}
                        </p>
                    )}

                    {/* Ações */}
                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={saving || !image}
                        >
                            <Send size={18} />
                            {saving ? "Enviando..." : "Enviar evidência"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
