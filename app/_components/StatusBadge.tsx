import { StatusMeta, TONE_CLASSES } from "../_lib/status";

/** A status pill: icon plus label, so the status never relies on colour alone. */
export const StatusBadge = ({ meta, className = "" }: { meta: StatusMeta; className?: string }) => {
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${TONE_CLASSES[meta.tone]} ${className}`}
    >
      <Icon className="size-3.5" aria-hidden />
      {meta.label}
    </span>
  );
};
