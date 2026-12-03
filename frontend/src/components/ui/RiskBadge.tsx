import { RISK_STYLES } from "@/lib/catalog";
import type { RiskLevel } from "@/lib/types";

export function RiskBadge({ level }: { level: RiskLevel }) {
  const style = RISK_STYLES[level] ?? RISK_STYLES.BAJO;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
      <span aria-hidden className="size-2" style={{ background: style.hex }} />
      Riesgo {style.label.toLowerCase()}
    </span>
  );
}
