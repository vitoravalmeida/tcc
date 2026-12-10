
import { UsersRound, Trash2 } from "lucide-react";

import UserListItem from "../ui/UserListItem";
import type { Participant } from "../../types/Participant";
import Button from "../ui/Button";

interface ManageParticipantsProps {
    participants: Participant[];
    onRemove: (participantId: string) => void;
    loading?: boolean;
    error?: string;
    readOnly?: boolean;
}

export default function ManageParticipants({
    participants,
    onRemove,
    loading = false,
    error = "",
    readOnly = false,
}: ManageParticipantsProps) {

    console.log("Participants:", participants);
    return (
        <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">

            {/* Cabeçalho */}
            <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <UsersRound size={22} className="text-primary" />

                    <h2 className="text-xl font-semibold text-text-primary">
                        Participantes da campanha
                    </h2>
                </div>

                {!loading && !error && (
                    <span className="text-sm text-text-secondary">
                        {participants.length} participantes
                    </span>
                )}
            </div>

            {readOnly && (
                <p className="mb-5 text-sm text-text-secondary">
                    Você é administrador da plataforma e não pode remover
                    participantes de campanhas de outros usuários.
                </p>
            )}

            {/* Listagem */}
            {loading ? (
                <p className="py-10 text-center text-text-secondary">
                    Carregando participantes...
                </p>
            ) : error ? (
                <p role="alert" className="py-10 text-center text-danger">
                    {error}
                </p>
            ) : participants.length > 0 ? (
                <div className="space-y-3">
                    {participants.map((participant) => (
                        <div
                            key={participant.id}
                            className="flex items-center gap-3 rounded-xl border border-gray-200 p-3"
                        >
                            <div className="min-w-0 flex-1">
                                <UserListItem
                                    username={participant.username}
                                    course={participant.course}
                                    photoUrl={participant.avatarUrl}
                                />
                            </div>

                            {!readOnly && (
                                <Button
                                    type="button"
                                    variant="danger"
                                    size="sm"
                                    onClick={() => onRemove(participant.userId)}
                                    title="Remover participante"
                                    aria-label={`Remover ${participant.username}`}
                                    className="shrink-0 p-2"
                                >
                                    <Trash2 size={18} />
                                </Button>
                            )}
                        </div>
                    ))}

                </div>
            ) : (
                <div className="flex flex-col items-center py-12 text-center">
                    <UsersRound
                        size={44}
                        className="mb-4 text-primary"
                    />

                    <h3 className="text-lg font-semibold text-text-primary">
                        Nenhum participante encontrado
                    </h3>

                    <p className="mt-2 text-sm text-text-secondary">
                        Esta campanha ainda não possui participantes.
                    </p>
                </div>
            )}
        </div>
    );
}
