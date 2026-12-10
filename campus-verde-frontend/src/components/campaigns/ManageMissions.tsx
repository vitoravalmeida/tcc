
import { Plus, ListTodo, Pencil } from "lucide-react";

import Button from "../ui/Button";
import type { Mission } from "../../types/Mission";

interface ManageMissionsProps {
    missions: Mission[];
    onAddMission: () => void;
    onEditMission: (missionId: string) => void;
    readOnly?: boolean;
}

export default function ManageMissions({
    missions,
    onAddMission,
    onEditMission,
    readOnly = false,
}: ManageMissionsProps) {
    return (
        <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">

            {/* Cabeçalho */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <ListTodo size={22} className="text-primary" />

                    <h2 className="text-xl font-semibold text-text-primary">
                        Missões da campanha
                    </h2>
                </div>

                {!readOnly && (
                    <Button
                        type="button"
                        variant="primary"
                        className="gap-2"
                        onClick={onAddMission}
                    >
                        <Plus size={18} />
                        Adicionar missão
                    </Button>
                )}
            </div>

            {readOnly && (
                <p className="mb-5 text-sm text-text-secondary">
                    Você é administrador da plataforma e não adicionar missões
                </p>
            )}

            {/* Listagem */}
            {missions.length > 0 ? (
                <div className="space-y-3">
                    {missions.map((mission) => (
                        <div
                            key={mission.id}
                            className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4"
                        >
                            <div>
                                <h3 className="font-semibold text-text-primary">
                                    {mission.title}
                                </h3>

                                <p className="mt-1 text-sm text-text-secondary">
                                    {mission.description}
                                </p>

                                <p className="mt-2 text-sm font-medium text-primary">
                                    {mission.points} pontos
                                </p>
                            </div>

                            {!readOnly && (
                                <button
                                    type="button"
                                    onClick={() => onEditMission(mission.id)}
                                    aria-label={`Editar missão ${mission.title}`}
                                    className="cursor-pointer rounded-lg border border-primary p-2 text-primary hover:bg-secondary"
                                >
                                    <Pencil size={18} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center py-12 text-center">
                    <ListTodo
                        size={44}
                        className="mb-4 text-primary"
                    />

                    <h3 className="text-lg font-semibold text-text-primary">
                        Nenhuma missão cadastrada
                    </h3>

                    <p className="mt-2 text-sm text-text-secondary">
                        {readOnly
                            ? "Você é administrador da plataforma e não pode adicionar missões a campanhas de outros usuários."
                            : "Adicione a primeira missão desta campanha."}
                    </p>
                </div>
            )}
        </div>
    );
}
