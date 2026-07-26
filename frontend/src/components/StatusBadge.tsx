import type { StatusOption } from "../api/types";

interface StatusBadgeProps {
  value: string | undefined;
  options: StatusOption[] | undefined;
}

export const StatusBadge = ({ value, options }: StatusBadgeProps) => {
  const option = options?.find((o) => o.label === value);
  const color = option?.color ?? "#999999";
  return (
    <span className="status-badge" style={{ backgroundColor: color }}>
      {value ?? "—"}
    </span>
  );
};
