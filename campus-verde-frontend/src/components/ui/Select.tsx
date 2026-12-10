
import type {
  ReactNode,
  SelectHTMLAttributes,
} from "react";

interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  icon?: ReactNode;
  children: ReactNode;
}

export default function Select({
  icon,
  children,
  className = "",
  ...props
}: SelectProps) {
  return (
    <div className="relative w-full">
      {icon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-primary">
          {icon}
        </span>
      )}

      <select
        className={`
        w-full rounded-md border border-primary/60
        bg-white px-4 py-3 text-sm
        text-text-primary
        focus:border-primary focus:outline-none
        focus:ring-2 focus:ring-primary/20
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${icon ? "pl-10" : "pl-4"}
        ${className}
      `}
        {...props}
      >
        {children}
      </select>
    </div>

  );
}
