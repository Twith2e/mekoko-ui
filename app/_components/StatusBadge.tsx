import { Titlecase } from "@/lib/utils";

const TONE_CLASSES: Record<string, string> = {
  success: "bg-sage/15 text-sage",
  delivered: "bg-sage/15 text-sage",
  paid: "bg-sage/15 text-sage",
  pending: "bg-cottagecore-sunset/60 text-fluorescent-fire",
  processing: "bg-cottagecore-sunset/60 text-fluorescent-fire",
  failed: "bg-red-100 text-red-600",
  cancelled: "bg-red-100 text-red-600",
};

export const StatusBadge = ({ status }: { status: string }) => {
  const tone = TONE_CLASSES[status.toLowerCase()] ?? "bg-parchment text-espresso";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${tone}`}
    >
      {Titlecase(status)}
    </span>
  );
};
