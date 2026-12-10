const API_URL = import.meta.env.VITE_API_URL;

export function getFileUrl( filePath?: string | null ): string | undefined {
    if (!filePath) return undefined;

    if (/^https?:\/\//i.test(filePath)) {
        return filePath;
    }

    const baseUrl = API_URL.replace(/\/api\/?$/, "");

    return `${baseUrl}/${filePath.replace(/^\/+/, "")}`;
}