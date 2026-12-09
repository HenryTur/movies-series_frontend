import type { ReactNode } from "react";

export const Icon = ({ name, size = 18 }: { name: string; size?: number }) => {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    chevron: <path d="m7 10 5 5 5-5" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.7-4 3.3-6 8-6s7.3 2 8 6" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" /></>,
    bookmark: <path d="M6 4h12v17l-6-4-6 4z" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    film: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14M17 5v14M3 9h4M17 9h4M3 15h4M17 15h4" /></>,
  };
  return (
    <svg aria-hidden="true" className="icon" fill="none" height={size} viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  );
};

interface ButtonProps {
  children: ReactNode;
  kind?: "primary" | "secondary" | "danger" | "ghost";
  onClick?: () => void;
  icon?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function Button({ children, kind = "primary", onClick, icon, type = "button", disabled }: ButtonProps) {
  return (
    <button className={`button ${kind}`} onClick={onClick} type={type} disabled={disabled}>
      {icon && <Icon name={icon} size={17} />}
      {children}
    </button>
  );
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "teal" | "muted" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export function Stars({ value, small = false }: { value: number | null; small?: boolean }) {
  return (
    <span className={`stars ${small ? "small" : ""}`} aria-label={value === null ? "Ei arvioita" : `${value} tähteä`}>
      <span>{"★★★★★"}</span>
      <b>{value === null ? "–" : value.toFixed(1)}</b>
    </span>
  );
}

interface FieldProps {
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: string;
  hint?: string;
  error?: string;
  autoComplete?: string;
}

export function Field({ label, value, onChange, placeholder, type = "text", hint, error, autoComplete }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        className={error ? "has-error" : ""}
        placeholder={placeholder}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange?.(e.target.value)}
      />
      {hint && <small>{hint}</small>}
      {error && <small className="error-text">{error}</small>}
    </label>
  );
}

export function Select({ label, value, onChange, children }: {
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="field select-field">
      {label && <span>{label}</span>}
      <select value={value} onChange={(e) => onChange?.(e.target.value)}>{children}</select>
      <Icon name="chevron" size={15} />
    </label>
  );
}

export function EmptyState({ kind, title, text, action }: { kind: string; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={kind} size={25} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function Poster({ pos, className = "" }: { pos: string; className?: string }) {
  return <div className={`poster ${className}`} style={{ backgroundPosition: pos }}><span className="poster-shade" /></div>;
}