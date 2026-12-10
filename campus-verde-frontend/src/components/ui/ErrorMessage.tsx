
import { AlertCircle } from "lucide-react";

interface ErrorMessageProps {
    message: string;
    className?: string;
}

export default function ErrorMessage({
    message,
    className = "",
}: ErrorMessageProps) {
    if (!message) return null;

    return (
        <div
            role="alert"
            className={`
                flex items-start gap-3
                rounded-lg border border-red-200
                bg-red-50 p-4 text-sm text-red-700
                ${className}
            `}
        >
            <AlertCircle size={20} className="shrink-0" />

            <p>{message}</p>
        </div>
    );
}
