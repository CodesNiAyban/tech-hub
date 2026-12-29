import { LucideIcon } from "lucide-react";

interface InfoCardProps {
  numberOfItems: number;
  variant?: "default" | "success";
  label: string;
  icon: LucideIcon;
}

const InfoCard = ({
  variant,
  icon: Icon,
  numberOfItems,
  label,
}: InfoCardProps) => {
  return (
    <div className="surface flex items-center gap-4 p-5">
      <Icon className={variant === "success" ? "text-emerald-700 dark:text-emerald-400" : "text-orange-700 dark:text-orange-300"} size={23} />
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <span className="ml-auto text-2xl font-semibold tabular-nums">{numberOfItems}</span>
    </div>
  );
};

export default InfoCard;