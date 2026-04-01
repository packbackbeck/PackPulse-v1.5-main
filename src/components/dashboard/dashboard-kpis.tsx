"use client";

import { KPICard } from "@/components/shared/kpi-card";
import { locations, metricsRegistry, type MetricDefinition, type Location } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import { useMetricsPrefs } from "@/lib/metrics-context";
import { useTimePeriod } from "@/lib/time-period-context";
import { useMemo } from "react";

/** Metric IDs that represent rates / averages and should NOT be multiplied by period */
const RATE_METRICS = new Set(["return-rate", "avg-reuse-cycle"]);

/** Compute a dynamic trend for a given metric based on actual location data.
 *  Longer periods produce dampened (less volatile) trends. */
function computeTrend(
    metric: MetricDefinition,
    filtered: Location[],
    period: string
): { trend: "up" | "down"; trendValue: string } {
    if (!filtered.length) return { trend: "up", trendValue: "" };

    // Damping factor: longer periods → less volatile percentage swings
    const dampFactor = period === "Today" ? 0.6
        : period === "Last 7 Days" ? 1
            : period === "Last 14 Days" ? 0.7
                : 0.5; // Last 30 Days

    // For count-based metrics, derive change from weighted borrowedChangePercent
    if (!RATE_METRICS.has(metric.id)) {
        const totalWeight = filtered.reduce((s, l) => s + l.borrowedThisWeek, 0);
        const weightedPct = totalWeight > 0
            ? filtered.reduce((s, l) => s + l.borrowedChangePercent * l.borrowedThisWeek, 0) / totalWeight
            : 0;
        const pct = Math.round(weightedPct * dampFactor);
        return {
            trend: pct >= 0 ? "up" : "down",
            trendValue: `${pct >= 0 ? "+" : ""}${pct}%`,
        };
    }

    // For return-rate: simulated improvement scaled by period
    if (metric.id === "return-rate") {
        const val = +(1.4 * dampFactor).toFixed(1);
        return { trend: "up", trendValue: `+${val}%` };
    }

    // For avg-reuse-cycle: simulated improvement scaled by period
    if (metric.id === "avg-reuse-cycle") {
        const val = +(0.3 * dampFactor).toFixed(1);
        return { trend: "up", trendValue: `+${val}` };
    }

    return { trend: "up", trendValue: "" };
}

export function DashboardKPIs() {
    const { isIncluded, selectedLocationId } = useLocationPrefs();
    const {
        activeMetricIds,
        selectedMetricId,
        selectMetric,
        compareMode,
        comparedMetricIds,
        toggleCompareMetric,
        getCompareColor,
    } = useMetricsPrefs();
    const { period, multiplier } = useTimePeriod();

    // ✅ Memoize filtered for stable identity
    const filtered = useMemo(
        () =>
            selectedLocationId
                ? locations.filter((l) => l.id === selectedLocationId)
                : locations.filter((l) => isIncluded(l.id)),
        [selectedLocationId, isIncluded]
    );

    // Get active metric definitions in order
    const activeMetrics = activeMetricIds
        .map((id) => metricsRegistry.find((m) => m.id === id))
        .filter(Boolean);

    const handleCardClick = (metricId: string) => {
        if (compareMode) {
            toggleCompareMetric(metricId);
        } else {
            selectMetric(metricId);
        }
    };

    const trendLabel = period === "Today" ? "vs yesterday" : period === "Last 7 Days" ? "vs prior week" : period === "Last 14 Days" ? "vs prior 14 days" : "vs prior 30 days";

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {activeMetrics.map((metric) => {
                if (!metric) return null;
                const rawValue = metric.compute(filtered);
                // Scale count-based metrics by period multiplier, leave rates unchanged
                const value = RATE_METRICS.has(metric.id) ? rawValue : Math.round(rawValue * multiplier);
                const isSelected = !compareMode && selectedMetricId === metric.id;
                const isCompared = compareMode && comparedMetricIds.includes(metric.id);
                const compareColor = getCompareColor(metric.id);

                // Dynamic trend from actual data
                const { trend, trendValue } = computeTrend(metric, filtered, period);

                return (
                    <button
                        key={metric.id}
                        onClick={() => handleCardClick(metric.id)}
                        className="text-left w-full"
                    >
                        <div
                            className={`rounded-xl border bg-card p-5 transition-all min-h-[140px] ${isSelected
                                ? "ring-2 ring-primary shadow-md"
                                : isCompared
                                    ? "ring-2 shadow-md"
                                    : "hover:shadow-sm"
                                }`}
                            style={
                                isCompared && compareColor
                                    ? { "--tw-ring-color": compareColor } as React.CSSProperties
                                    : undefined
                            }
                        >
                            <KPICard
                                bare
                                title={metric.label}
                                value={metric.format(value)}
                                description={metric.description}
                                trend={trend}
                                trendValue={trendValue}
                                trendLabel={trendLabel}
                            />
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
