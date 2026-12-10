export interface Participant {
    id: string;
    userId: string;
    username: string;
    course?: string | null;
    avatarUrl?: string | null;
}