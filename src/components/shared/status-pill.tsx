import { Badge } from "@/components/ui/badge";

type StatusLevel = "Excellent" | "Good" | "Needs Attention" | "Critical";

const variants: Record<StatusLevel, string> = {
    Excellent:
        "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
    Good: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
    "Needs Attention":
        "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
    Critical:
        "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
};

interface StatusPillProps {
    status: StatusLevel;
}

export function StatusPill({ status }: StatusPillProps) {
    return (
        <Badge variant="outline" className={`text-xs font-medium ${variants[status]}`}>
            {status}
        </Badge>
    );
}
