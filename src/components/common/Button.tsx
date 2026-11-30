import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./Button.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  children: ReactNode;
};

export default function Button({
  variant = "primary",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button className={`button ${variant}`} {...rest}>
      {children}
    </button>
  );
}