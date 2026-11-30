import type { ReactNode } from "react";
import "./Alert.css";

type AlertProps = {
  tone?: "error" | "success" | "info";
  children: ReactNode;
};

export default function Alert({ tone = "info", children }: AlertProps) {
  return (
    <div className={`alert ${tone}`} role="alert">
      {children}
    </div>
  );
}