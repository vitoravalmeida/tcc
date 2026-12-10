
import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
    onClick: () => void;
    disabled?: boolean;
    label?: string;
}

export default function DeleteButton({
    onClick,
    disabled = false,
    label = "Excluir",
}: DeleteButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="
                flex cursor-pointer items-center justify-center gap-2
                rounded-lg bg-red-600 px-4 py-2
                font-medium text-white
                transition-colors
                hover:bg-red-700
                disabled:cursor-not-allowed
                disabled:opacity-50
            "
        >
            <Trash2 size={18} />
            {label}
        </button>
    );
}
