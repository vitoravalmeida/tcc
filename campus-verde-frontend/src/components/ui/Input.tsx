
import { useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
}

export default function Input({
  icon,
  type = "text",
  className = "",
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="relative w-full">
      {icon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-primary">
          {icon}
        </span>
      )}

      <input
        type={isPassword && showPassword ? "text" : type}
        className={`
          w-full rounded-md border border-primary/60
          bg-white py-3 text-sm text-text-primary
          placeholder:text-text-secondary
          focus:border-primary focus:outline-none
          focus:ring-2 focus:ring-primary/20
          disabled:opacity-50
          disabled:cursor-not-allowed
          ${icon ? "pl-10" : "pl-4"}
          ${isPassword ? "pr-11" : "pr-4"}
          ${className}
        `}
        {...props}
      />

      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          disabled={props.disabled}
          className="absolute inset-y-0 right-3 flex items-center text-primary cursor-pointer hover:text-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={showPassword}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  );
}
