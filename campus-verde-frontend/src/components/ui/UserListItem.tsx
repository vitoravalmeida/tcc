
import type { ReactNode } from "react";
import { UserRound } from "lucide-react";
import type { UserListItemProps } from "../../types/UserListItem";

import { getFileUrl } from "../../utils/fileUrl";

export default function UserListItem({
    username,
    course,
    photoUrl,
    action,
    className = "",
}: UserListItemProps) {
    return (
        <div
            className={`
                flex items-center gap-4 rounded-xl
                border border-gray-200 bg-white p-4
                ${className}
            `}
        >
            {/* Foto do usuário */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                {photoUrl ? (
                    <img
                        src={getFileUrl(photoUrl)}
                        alt={`Foto de ${username}`}
                        className="h-full w-full object-cover"
                    />
                    
                ) : (
                    <UserRound
                        size={24}
                        className="text-primary"
                    />
                )}
            </div>

            {/* Informações */}
            <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-text-primary">
                    {username}
                </h3>

                <p className="mt-1 text-sm text-text-secondary">
                    {course || "Curso não informado"}
                </p>
            </div>

            {/* Ações opcionais */}
            {action && (
                <div className="shrink-0">
                    {action}
                </div>
            )}
        </div>
    );
}


