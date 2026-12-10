
import axios from "axios";

interface ApiErrorResponse {
    message?: string | string[];
}

export function getApiErrorMessage(
    error: unknown,
    fallback = "Ocorreu um erro inesperado.",
    messages: Record<string, string> = {}
): string {
    if (!axios.isAxiosError<ApiErrorResponse>(error)) {
        return fallback;
    }

    const message = error.response?.data?.message;

    if (typeof message === "string") {
        return messages[message] ?? message;
    }

    if (Array.isArray(message)) {
        return message
            .map((item) => messages[item] ?? item)
            .join(", ");
    }

    return fallback;
}
