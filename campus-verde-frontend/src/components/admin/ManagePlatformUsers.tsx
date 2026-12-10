import { UsersRound, Trash2, Ban, Plus } from "lucide-react";

import UserListItem from "../ui/UserListItem";
import type { AdminUser } from "../../services/platformAdminService";
import Button from "../ui/Button";

interface ManagePlatformUsersProps {
    users: AdminUser[];
    total: number;
    loading: boolean;
    error: string;
    onSuspend: (userId: string) => void;
    onCreate: () => void;
}

export default function ManagePlatformUsers({
    users,
    total,
    loading,
    error,
    onSuspend,
    onCreate,
}: ManagePlatformUsersProps) {
    return (
        <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <UsersRound size={22} className="text-primary" />

                    <h2 className="text-xl font-semibold text-text-primary">
                        Usuários da plataforma
                    </h2>

                    
                </div>

                {!loading && !error && (
                    <span className="text-sm text-text-secondary">
                        {total} usuários
                    </span>
                )}

                <Button
                    type="button"
                    variant="primary"
                    className="gap-2"
                    onClick={onCreate}
                >
                    <Plus size={18} />
                    Cadastrar Usuários
                </Button>
            </div>

            {loading ? (
                <p className="py-10 text-center text-text-secondary">
                    Carregando usuários...
                </p>
            ) : error ? (
                <p role="alert" className="py-10 text-center text-danger">
                    {error}
                </p>
            ) : users.length === 0 ? (
                <p className="py-10 text-center text-text-secondary">
                    Nenhum usuário encontrado.
                </p>
            ) : (
                <div className="space-y-3">
                    {users.map((user) => (
                        <div
                            key={user.id}
                            className="flex items-center gap-3"
                        >
                            <div className="min-w-0 flex-1">
                                <UserListItem
                                    username={user.username}
                                    course={user.course ?? ""}
                                    photoUrl={user.avatarUrl ?? null}
                                />
                            </div>

                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                onClick={() => onSuspend(user.id)}
                                disabled={user.role === "ADMIN" || user.status === "SUSPENDED"}
                                title="Suspender usuário"
                                aria-label={`Suspender ${user.username}`}
                                className="shrink-0"
                            >
                                <Ban size={18} />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}