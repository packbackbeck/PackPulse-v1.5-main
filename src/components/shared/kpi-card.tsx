"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KPICardProps {
    title: string;
    value: string;
    description: string;
    trend: "up" | "down" | "neutral";
    trendValue: string;
    trendLabel: string;
    /** If true, renders only inner content without the wrapper */
    bare?: boolean;
}

function KPIContent({
    title,
    value,
    description,
    trend,
    trendValue,
    trendLabel,
}: Omit<KPICardProps, "bare">) {
    const TrendIcon =
        trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
    const trendColor =
        trend === "up"
            ? "text-emerald-600"
            : trend === "down"
                ? "text-red-500"
                : "text-muted-foreground";

    return (
        <>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            {trendValue && (
                <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trendColor}`}>
                    <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                        {trendValue} {trendLabel}
                    </span>
                </div>
            )}
        </>
    );
}

export function KPICard({ bare, ...props }: KPICardProps) {
    if (bare) {
        return <KPIContent {...props} />;
    }

    /* Matches the exact same wrapper used by <DashboardKPIs> */
    return (
        <div className="rounded-xl border bg-card p-5 text-card-foreground">
            <KPIContent {...props} />
        </div>
    );
}
