import { cn } from "@/lib/utils";
import { Progress } from "./ui/progress";

interface CourseProgressProps {
  value: number;
  variant?: "default" | "success";
  size?: "default" | "sm";
}

const colorByVariant = {
  default: "text-muted-foreground",
  success: "text-emerald-700 dark:text-emerald-400",
};

const sizeByVariant = {
  default: "text-sm",
  sm: "text-xs",
};

export const CourseProgress = ({
  value,
  variant,
  size,
}: CourseProgressProps) => {
  return (
    <div>
      <Progress className="h-1.5" value={value} variant={variant} />
      <p
        className={cn(
          "font-medium mt-2 text-muted-foreground",
          colorByVariant[variant || "default"],
          sizeByVariant[size || "sm"]
        )}
      >
        {Math.round(value)}% Complete
      </p>
    </div>
  );
};