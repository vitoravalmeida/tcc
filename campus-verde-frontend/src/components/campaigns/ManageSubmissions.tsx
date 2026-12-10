
import { ClipboardCheck, Trophy } from "lucide-react";

import Button from "../ui/Button";
import { getFileUrl } from "../../utils/fileUrl";
import { SubmissionStatus } from "../../constants/SubmissionStatus";

import type { SubmissionResponse } from "../../types/SubmissionResponse";

type CampaignSubmission = SubmissionResponse & {
    evidenceUrl?: string | null;
    participantComment?: string | null;
    user?: {
        username?: string | null;
    };
    mission?: {
        title?: string | null;
    };
};

interface ManageSubmissionsProps {
    submissions: CampaignSubmission[];
    loading?: boolean;
    error?: string;
    onReview: (submissionId: string) => void;
    readOnly?: boolean;
}

export default function ManageSubmissions({
    submissions,
    loading = false,
    error = "",
    onReview,
    readOnly = false
}: ManageSubmissionsProps) {


    return (
        <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">

            {/* Cabeçalho */}
            <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <ClipboardCheck size={22} className="text-primary" />

                    <h2 className="text-xl font-semibold text-text-primary">
                        Submissões da campanha
                    </h2>
                </div>

                {!loading && !error && (
                    <span className="text-sm text-text-secondary">
                        {submissions.length} submissões
                    </span>
                )}
            </div>


            {readOnly && (
                <p className="mb-5 text-sm text-text-secondary">
                    Você é administrador da plataforma e não pode avaliar
                    evidências de campanhas de outros usuários.
                </p>
            )}



            {/* Listagem */}
            {loading ? (
                <p className="py-10 text-center text-text-secondary">
                    Carregando submissões...
                </p>
            ) : error ? (
                <p role="alert" className="py-10 text-center text-danger">
                    {error}
                </p>
            ) : submissions.length === 0 ? (
                <p className="py-10 text-center text-text-secondary">
                    Nenhuma submissão encontrada.
                </p>
            ) : (
                <div className="space-y-4">
                    {submissions.map((submission) => (
                        <article
                            key={submission.id}
                            className="rounded-xl border border-gray-200 p-5"
                        >
                            {/* Missão e status */}
                            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold text-text-primary">
                                        {submission.missionTitle ?? "Missão"}
                                    </h3>

                                    <p className="mt-1 text-sm text-text-secondary">
                                        {submission.username ?? "Participante"}
                                    </p>
                                </div>

                                <span className="text-sm font-medium text-primary">
                                    {submission.status === SubmissionStatus.PENDING
                                        ? "Pendente"
                                        : submission.status === SubmissionStatus.APPROVED
                                            ? "Aprovada"
                                            : "Rejeitada"}
                                </span>
                            </div>

                            {/* Evidência */}
                            {submission.evidenceUrl && (
                                <img
                                    src={getFileUrl(submission.evidenceUrl)}
                                    alt="Mission evidence"
                                    className="mb-4 max-h-64 w-full rounded-lg object-contain"
                                />
                            )}

                            {/* Comentário do participante */}
                            {submission.participantComment && (
                                <p className="mb-4 text-sm text-text-secondary">
                                    {submission.participantComment}
                                </p>
                            )}

                            {/* Ações */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
                                <div className="flex items-center gap-2 text-sm text-primary">
                                    <Trophy size={17} />
                                    {submission.pointsAwarded} pontos concedidos
                                </div>

                                {!readOnly && submission.status === SubmissionStatus.PENDING && (
                                    <Button
                                        type="button"
                                        variant="primary"
                                        onClick={() => onReview(submission.id)}
                                    >
                                        Avaliar evidência
                                    </Button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
