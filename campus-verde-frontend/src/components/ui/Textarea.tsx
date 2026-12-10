
import type { TextareaHTMLAttributes, ReactNode } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    icon?: ReactNode;
}

export default function Textarea({
    icon,
    className = "",
    rows = 5,
    ...props
}: TextareaProps) {
    return (
        <div className="relative w-full">
            {icon && (
                <span className="pointer-events-none absolute left-3 top-3 text-primary">
                    {icon}
                </span>
            )}

            <textarea
                rows={rows}
                className={`
                    w-full rounded-md border border-primary/60
                    bg-white py-3 text-sm text-text-primary
                    placeholder:text-text-secondary
                    focus:border-primary focus:outline-none
                    focus:ring-2 focus:ring-primary/20
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    resize-none


                    ${icon ? "pl-10" : "pl-4"}
                    pr-4
                    ${className}
                `}
                {...props}
            />
        </div>
    );
}
