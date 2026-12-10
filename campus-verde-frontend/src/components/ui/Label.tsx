
import type { LabelHTMLAttributes, ReactNode } from "react";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode;
  htmlFor: string;
}

export default function Label({
  children,
  htmlFor,
  className = "",
  ...props
}: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={`text-sm font-medium text-text-primary ${className}`}
      {...props}
    >
      {children}
    </label>
  );
}
