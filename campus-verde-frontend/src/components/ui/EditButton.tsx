
import { Pencil } from "lucide-react";

interface EditButtonProps {
    onClick: () => void;
    className?: string;
}

export default function EditButton({
    onClick,
    className = "",
}: EditButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Editar"
            title="Editar"
            className={`
                flex h-9 w-9 items-center justify-center
                rounded-lg border border-primary
                bg-white text-primary
                transition-colors duration-200
                hover:bg-primary hover:text-white
                cursor-pointer
                ${className}
            `}
        >
            <Pencil size={17} />
        </button>
    );
}
