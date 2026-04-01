"use client";

import { useEffect, useState, useMemo } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { locations, metricsRegistry, type MetricDefinition } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import { useMetricsPrefs, COMPARE_COLORS } from "@/lib/metrics-context";
import { useTimePeriod } from "@/lib/time-period-context";
import { useTargets } from "@/lib/target-context";
import { buildChartData, extractBaseShape } from "@/lib/chart-utils";
import { BarChart3 } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const RATE_METRICS = new Set(["return-rate", "avg-reuse-cycle"]);

const UNIT_FAMILIES: Record<string, string> = {
    count: "count",
    members: "count",
    "%": "percentage",
    "×": "multiplier",
    "€": "currency",
    kg: "weight",
};

function getUnitFamily(unit: string): string {
    return UNIT_FAMILIES[unit] ?? unit;
}

function haveSameUnitFamily(metrics: MetricDefinition[]): boolean {
    if (metrics.length <= 1) return true;
    const families = metrics.map((m) => getUnitFamily(m.unit));
    return families.every((f) => f === families[0]);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function findPeakLow(data: Record<string, unknown>[], key: string) {
    if (data.length < 3) return null;
    const val = (row: Record<string, unknown>) => Number(row[key] ?? row.value ?? 0);
    let maxIdx = 0, minIdx = 0;
    for (let i = 1; i < data.length; i++) {
        if (val(data[i]) > val(data[maxIdx])) maxIdx = i;
        if (val(data[i]) < val(data[minIdx])) minIdx = i;
    }
    const maxVal = val(data[maxIdx]);
    const minVal = val(data[minIdx]);
    if (maxVal === 0 || (maxVal - minVal) / maxVal < 0.05) return null;
    return { peakIdx: maxIdx, lowIdx: minIdx };
}

/** Index-100 normalization: all metrics start at 100, divergence shows relative change */
function normalizeRow(
    row: Record<string, string | number>,
    baselines: Record<string, number>,
    metricIds: string[]
): Record<string, string | number> {
    const normalized: Record<string, string | number> = { date: row.date };
    for (const id of metricIds) {
        const raw = Number(row[id] ?? 0);
        const base = baselines[id];
        normalized[id] = base !== 0 ? +((raw / base * 100).toFixed(1)) : 100;
        normalized[`${id}_actual`] = raw;
    }
    return normalized;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function KpiTrendChart() {
    const {
        selectedMetricId,
        compareMode,
        comparedMetricIds,
        toggleCompareMode,
        setComparedMetrics,
    } = useMetricsPrefs();
    const { isIncluded, selectedLocationId } = useLocationPrefs();
    const { period, multiplier } = useTimePeriod();
    const { targets, targetVisible } = useTargets();
    const [mounted, setMounted] = useState(false);
    const [forceNormalized, setForceNormalized] = useState<boolean | null>(null);
    const [issueVsReturnActive, setIssueVsReturnActive] = useState(false);

    useEffect(() => setMounted(true), []);

    // ✅ Same filtered locations as DashboardKPIs
    const filtered = useMemo(
        () =>
            selectedLocationId
                ? locations.filter((l) => l.id === selectedLocationId)
                : locations.filter((l) => isIncluded(l.id)),
        [selectedLocationId, isIncluded]
    );

    // Determine which metrics to show
    const visibleMetricIds = compareMode ? comparedMetricIds : (selectedMetricId ? [selectedMetricId] : []);
    const visibleMetrics = visibleMetricIds
        .map((id) => metricsRegistry.find((m) => m.id === id))
        .filter(Boolean) as MetricDefinition[];

    // Unit family analysis
    const sameFamily = haveSameUnitFamily(visibleMetrics);
    const isMultiMetric = visibleMetrics.length > 1;

    const isNormalized = isMultiMetric
        ? (forceNormalized !== null ? forceNormalized : !sameFamily)
        : false;

    useEffect(() => {
        setForceNormalized(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [comparedMetricIds.join(","), compareMode]);

    // Clear Issue vs Return flag when compare mode is toggled off or metrics change manually
    useEffect(() => {
        if (!compareMode) setIssueVsReturnActive(false);
    }, [compareMode]);

    useEffect(() => {
        // If user manually changes compared metrics, clear the flag
        if (issueVsReturnActive) {
            const hasIssue = comparedMetricIds.includes("total-borrows");
            const hasReturn = comparedMetricIds.includes("total-returns");
            if (!hasIssue || !hasReturn || comparedMetricIds.length !== 2) {
                setIssueVsReturnActive(false);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [comparedMetricIds.join(",")]);

    const handleIssueVsReturn = () => {
        if (issueVsReturnActive) {
            setIssueVsReturnActive(false);
            toggleCompareMode();
        } else {
            setIssueVsReturnActive(true);
            setComparedMetrics(["total-borrows", "total-returns"]);
        }
    };

    // ─── Compute actual KPI values (same logic as DashboardKPIs) ─────────
    const actualValues = useMemo(() => {
        const vals: Record<string, number> = {};
        for (const m of visibleMetrics) {
            const raw = m.compute(filtered);
            vals[m.id] = RATE_METRICS.has(m.id) ? raw : Math.round(raw * multiplier);
        }
        return vals;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visibleMetrics.map(m => m.id).join(","), filtered, multiplier]);

    // ─── Build chart data via shared utility ─────────────────────────────
    const rawChartData = useMemo(() => {
        if (visibleMetrics.length === 0) return [];

        if (visibleMetrics.length === 1) {
            const m = visibleMetrics[0];
            const kpiVal = actualValues[m.id] ?? 0;
            const isRate = RATE_METRICS.has(m.id);
            const t = targets[m.id] ?? m.timeSeries[0]?.target ?? 0;
            return buildChartData(kpiVal, extractBaseShape(m.timeSeries), period, isRate, t);
        }

        // Multi-metric: build each series independently, then merge
        const allSeries = visibleMetrics.map((m) => {
            const kpiVal = actualValues[m.id] ?? 0;
            const isRate = RATE_METRICS.has(m.id);
            const t = targets[m.id] ?? m.timeSeries[0]?.target ?? 0;
            return {
                id: m.id,
                data: buildChartData(kpiVal, extractBaseShape(m.timeSeries), period, isRate, t),
            };
        });

        const maxLen = Math.max(...allSeries.map((s) => s.data.length));
        const merged: Record<string, string | number>[] = [];

        for (let i = 0; i < maxLen; i++) {
            const row: Record<string, string | number> = {
                date: allSeries[0].data[i]?.date ?? `${i}`,
            };
            for (const series of allSeries) {
                row[series.id] = series.data[i]?.value ?? 0;
            }
            row.target = allSeries[0].data[i]?.target ?? 0;
            merged.push(row);
        }

        return merged;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visibleMetrics.map(m => m.id).join(","), period, targets, actualValues]);

    // Normalized chart data
    const chartData = useMemo(() => {
        if (!isNormalized || rawChartData.length === 0 || visibleMetrics.length <= 1) {
            return rawChartData;
        }

        const baselines: Record<string, number> = {};
        const firstRow = rawChartData[0] as Record<string, string | number>;
        for (const m of visibleMetrics) {
            baselines[m.id] = Number(firstRow[m.id] ?? 0);
        }

        return rawChartData.map((row) =>
            normalizeRow(row as Record<string, string | number>, baselines, visibleMetrics.map(m => m.id))
        );
    }, [rawChartData, isNormalized, visibleMetrics]);

    // Peak/low analysis — returns indices, not date strings
    const peakLowMap = useMemo(() => {
        const map: Record<string, { peakIdx: number; lowIdx: number }> = {};
        if (chartData.length < 3) return map;
        for (const m of visibleMetrics) {
            const key = visibleMetrics.length === 1 ? "value" : m.id;
            const result = findPeakLow(chartData as Record<string, unknown>[], key);
            if (result) map[m.id] = result;
        }
        return map;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chartData, visibleMetrics.map(m => m.id).join(",")]);

    const hasContent = visibleMetrics.length > 0;
    const singleMetric = visibleMetrics.length === 1 ? visibleMetrics[0] : null;

    const showTarget = singleMetric
        ? targetVisible[singleMetric.id] !== false
        : false;

    const chartTitle = compareMode
        ? (issueVsReturnActive ? "Issue vs Return" : "Compare Metrics")
        : (singleMetric ? singleMetric.label : "Metric Graph");

    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }: {
        active?: boolean;
        payload?: Array<{ name?: string; value?: number; dataKey?: string; color?: string }>;
        label?: string;
    }) => {
        if (!active || !payload?.length) return null;

        return (
            <div className="rounded-lg border bg-background px-3 py-2 shadow-md">
                <p className="text-xs font-medium text-muted-foreground mb-1.5">{label}</p>
                {payload.filter(p => p.dataKey !== "target").map((entry, i) => {
                    const metric = visibleMetrics.find(m => m.id === entry.dataKey) ?? singleMetric;
                    const displayValue = entry.value ?? 0;

                    if (isNormalized && entry.dataKey) {
                        const rawRow = rawChartData.find(r =>
                            (r as Record<string, unknown>).date === label
                        ) as Record<string, unknown> | undefined;
                        const actualVal = rawRow ? Number(rawRow[entry.dataKey] ?? 0) : 0;
                        const formattedActual = metric ? metric.format(actualVal) : String(actualVal);
                        const indexDiff = displayValue - 100;

                        return (
                            <div key={i} className="flex items-center gap-2 text-xs">
                                <span
                                    className="inline-block h-2 w-2 rounded-full"
                                    style={{ backgroundColor: entry.color }}
                                />
                                <span className="font-medium">{metric?.label ?? entry.name}</span>
                                <span className="text-muted-foreground ml-auto pl-3">
                                    {formattedActual}
                                    <span className="ml-1 text-[10px] opacity-70">
                                        (idx {displayValue.toFixed(0)}, {indexDiff >= 0 ? "+" : ""}{indexDiff.toFixed(1)}%)
                                    </span>
                                </span>
                            </div>
                        );
                    }

                    const formattedVal = metric ? metric.format(displayValue) : String(displayValue);
                    return (
                        <div key={i} className="flex items-center gap-2 text-xs">
                            <span
                                className="inline-block h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.color ?? "#334155" }}
                            />
                            <span className="font-medium">{metric?.label ?? entry.name}</span>
                            <span className="text-muted-foreground ml-auto pl-3">{formattedVal}</span>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <Card>
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{chartTitle}</CardTitle>
                    <button
                        onClick={handleIssueVsReturn}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${issueVsReturnActive
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "border bg-muted/50 text-muted-foreground hover:bg-accent hover:text-foreground"
                            }`}
                    >
                        Issue vs Return
                    </button>
                </div>
                {issueVsReturnActive && visibleMetrics.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-2">
                        {visibleMetrics.map((m, i) => (
                            <div key={m.id} className="flex items-center gap-1.5">
                                <span
                                    className="inline-block h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: COMPARE_COLORS[i] }}
                                />
                                <span className="text-xs text-muted-foreground">
                                    {m.label}
                                    {!sameFamily && (
                                        <span className="ml-1 text-[10px] opacity-60">({m.unit})</span>
                                    )}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </CardHeader>
            <CardContent>
                {!hasContent ? (
                    <div className="flex h-80 flex-col items-center justify-center gap-2 text-muted-foreground">
                        <BarChart3 className="h-8 w-8 opacity-40" />
                        <p className="text-sm">
                            {compareMode
                                ? "Click metric cards above to compare"
                                : "Click a metric card above to see its trend"}
                        </p>
                    </div>
                ) : !mounted ? (
                    <div className="h-80" />
                ) : (
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={chartData}
                                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="4 3"
                                    vertical={false}
                                    stroke="#cbd5e1"
                                    strokeOpacity={0.6}
                                    strokeWidth={0.75}
                                    yAxisId="left"
                                />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    yAxisId="left"
                                    tick={{ fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={48}
                                    tickCount={5}
                                    tickFormatter={
                                        isNormalized
                                            ? (v: number) => `${v}%`
                                            : singleMetric
                                                ? (v: number) => singleMetric.format(v)
                                                : undefined
                                    }
                                    label={isNormalized ? {
                                        value: "index",
                                        angle: -90,
                                        position: "insideLeft",
                                        offset: 10,
                                        style: { fontSize: 11, fill: "#9ca3af" },
                                    } : undefined}
                                />
                                {isMultiMetric && !isNormalized && visibleMetrics.length === 2 && (
                                    <YAxis
                                        yAxisId="right"
                                        orientation="right"
                                        tick={{ fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                        width={48}
                                        stroke={COMPARE_COLORS[1]}
                                        tickFormatter={(v: number) => {
                                            const m = visibleMetrics[1];
                                            return m ? m.format(v) : String(v);
                                        }}
                                    />
                                )}

                                <Tooltip content={<CustomTooltip />} />

                                {isNormalized && (
                                    <ReferenceLine
                                        yAxisId="left"
                                        y={100}
                                        stroke="#9ca3af"
                                        strokeDasharray="4 4"
                                        strokeOpacity={0.5}
                                        label={{
                                            value: "baseline",
                                            position: "insideBottomRight",
                                            fontSize: 10,
                                            fill: "#9ca3af",
                                        }}
                                    />
                                )}

                                {showTarget && chartData.length > 0 && (chartData[0] as Record<string, number>).target > 0 && (
                                    <ReferenceLine
                                        yAxisId="left"
                                        y={(chartData[0] as Record<string, number>).target}
                                        stroke="#6b7280"
                                        strokeDasharray="4 4"
                                        strokeOpacity={0.7}
                                        label={{
                                            value: "Target",
                                            position: "insideBottomRight",
                                            fontSize: 12,
                                            fill: "#6b7280",
                                            fontWeight: 500,
                                        }}
                                    />
                                )}

                                {visibleMetrics.length === 1 ? (
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="value"
                                        stroke={compareMode ? COMPARE_COLORS[0] : "#334155"}
                                        strokeWidth={2.5}
                                        dot={(props: Record<string, unknown>) => {
                                            const { cx, cy, index } = props as {
                                                cx: number; cy: number;
                                                index: number;
                                            };
                                            const pl = singleMetric ? peakLowMap[singleMetric.id] : null;
                                            const baseColor = compareMode ? COMPARE_COLORS[0] : "#334155";
                                            let fill = baseColor;
                                            if (pl && index === pl.peakIdx) fill = "#22c55e";
                                            else if (pl && index === pl.lowIdx) fill = "#dc2626";
                                            return (
                                                <circle
                                                    cx={cx}
                                                    cy={cy}
                                                    r={3}
                                                    fill={fill}
                                                    stroke="#fff"
                                                    strokeWidth={2}
                                                />
                                            );
                                        }}
                                        activeDot={{ r: 5 }}
                                        name={singleMetric?.label}
                                    />
                                ) : (
                                    visibleMetrics.map((m, i) => {
                                        const color = COMPARE_COLORS[i];
                                        const axisId = !isNormalized && visibleMetrics.length === 2 && i === 1
                                            ? "right"
                                            : "left";
                                        return (
                                            <Line
                                                key={m.id}
                                                yAxisId={axisId}
                                                type="monotone"
                                                dataKey={m.id}
                                                stroke={color}
                                                strokeWidth={2.5}
                                                dot={{ fill: color, r: 3, strokeWidth: 2, stroke: "#fff" }}
                                                activeDot={{ r: 5 }}
                                                name={m.label}
                                            />
                                        );
                                    })
                                )}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card >
    );
}
