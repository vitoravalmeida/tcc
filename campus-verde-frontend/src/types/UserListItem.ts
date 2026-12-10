import type { ReactNode } from "react";

export interface UserListItemProps {
    username: string;
    course?: string | null;
    photoUrl?: string | null;
    action?: ReactNode;
    className?: string;
}