"use client";

import { useMemo, useCallback } from "react";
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
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    createColumnHelper,
} from "@tanstack/react-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { KPICard } from "@/components/shared/kpi-card";
import { StatusPill } from "@/components/shared/status-pill";
import { PageHeader } from "@/components/layout/header";
import { locations } from "@/lib/mock-data";
import { buildChartData } from "@/lib/chart-utils";
import { useLocationPrefs } from "@/lib/location-context";
import { useTimePeriod } from "@/lib/time-period-context";
import { TrendingUp, TrendingDown } from "lucide-react";

// ─── Return table columns ─────────────────────────────────────────────────

interface ReturnRow {
    name: string;
    returnRate: number;
    returnSessions: number;
    avgReturnTime: string;
    status: "Excellent" | "Good" | "Needs Attention" | "Critical";
}

const colHelper = createColumnHelper<ReturnRow>();

const returnColumns = [
    colHelper.accessor("name", {
        header: "Location",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    colHelper.accessor("returnRate", {
        header: "Return Rate",
        cell: (info) => {
            const val = info.getValue();
            return (
                <div className={`text-sm font-medium ${val >= 85 ? "text-emerald-600" : val >= 75 ? "text-amber-600" : "text-red-500"}`}>
                    {val}%
                </div>
            );
        },
    }),
    colHelper.accessor("returnSessions", {
        header: "Return Sessions",
        cell: (info) => <span>{info.getValue().toLocaleString()}</span>,
    }),
    colHelper.accessor("avgReturnTime", {
        header: "Avg Return Time",
        cell: (info) => <span>{info.getValue()}</span>,
    }),
    colHelper.accessor("status", {
        header: "Status",
        cell: (info) => <StatusPill status={info.getValue()} />,
    }),
];

// Base shape proportions for realistic daily variation (from original baseReturnSeries)
const RETURN_BASE_SHAPE = [180, 245, 210, 275, 168, 232, 263];
const RETURN_TARGET = 220;

// ─── Return page content ──────────────────────────────────────────────────

export default function ReturnPage() {
    const { isIncluded, selectedLocationId } = useLocationPrefs();
    const { period, multiplier } = useTimePeriod();

    // ✅ Memoize filtered so downstream memos have a stable reference
    const filtered = useMemo(
        () =>
            selectedLocationId
                ? locations.filter((l) => l.id === selectedLocationId)
                : locations.filter((l) => isIncluded(l.id)),
        [selectedLocationId, isIncluded]
    );

    // Compute KPIs dynamically, scaled by period
    const totalReturns = Math.round(filtered.reduce((s, l) => s + l.returnSessions, 0) * multiplier);
    const avgReturnRate = filtered.length
        ? (filtered.reduce((s, l) => s + l.returnRate, 0) / filtered.length)
        : 0;
    const avgReturnTime = filtered.length
        ? filtered.reduce((s, l) => s + parseFloat(l.avgReturnTime), 0) / filtered.length
        : 0;
    const topReturn = filtered.length
        ? [...filtered].sort((a, b) => b.returnRate - a.returnRate)[0]
        : null;
    const worstReturn = filtered.length
        ? [...filtered].sort((a, b) => a.returnRate - b.returnRate)[0]
        : null;

    // Dynamic trend: derive return change from borrowedChangePercent (returns track borrows)
    const weightedChange = filtered.length
        ? filtered.reduce((s, l) => s + l.borrowedChangePercent * l.returnSessions, 0) /
        filtered.reduce((s, l) => s + l.returnSessions, 0)
        : 0;
    const returnTrendPct = Math.round(weightedChange);
    const returnTrend: "up" | "down" = returnTrendPct >= 0 ? "up" : "down";
    const returnTrendStr = `${returnTrendPct >= 0 ? "+" : ""}${returnTrendPct}%`;

    // Return rate trend: compare current avg vs simulated prior
    const priorReturnRate = avgReturnRate - 1.4; // simulated prior
    const rateDelta = +(avgReturnRate - priorReturnRate).toFixed(1);
    const rateTrend: "up" | "down" = rateDelta >= 0 ? "up" : "down";

    const periodLabel = period === "Today" ? "today" : period === "Last 7 Days" ? "this week" : period === "Last 14 Days" ? "last 14 days" : "last 30 days";
    const trendLabel = period === "Today" ? "vs yesterday" : period === "Last 7 Days" ? "vs prior week" : period === "Last 14 Days" ? "vs prior 14 days" : "vs prior 30 days";

    const returnKPIs = [
        {
            title: "Total Returns",
            value: totalReturns.toLocaleString(),
            description: `Packages returned ${periodLabel}`,
            trend: returnTrend,
            trendValue: returnTrendStr,
            trendLabel,
        },
        {
            title: "Average Return Rate",
            value: `${avgReturnRate.toFixed(1)}%`,
            description: "Average across all locations",
            trend: rateTrend,
            trendValue: `${rateDelta >= 0 ? "+" : ""}${rateDelta}%`,
            trendLabel,
        },
        {
            title: "Avg Return Time",
            value: `${avgReturnTime.toFixed(1)} days`,
            description: "Average time to return a package",
            trend: "down" as const,
            trendValue: "-0.3 days",
            trendLabel,
        },
        {
            title: "Top Return Location",
            value: topReturn ? `${topReturn.returnRate}%` : "—",
            description: topReturn ? topReturn.name : "—",
            trend: (topReturn && topReturn.returnRate >= 85 ? "up" : "down") as "up" | "down",
            trendValue: topReturn ? `${topReturn.returnRate}% rate` : "",
            trendLabel: worstReturn ? `lowest: ${worstReturn.returnRate}%` : "",
        },
    ];

    const returnRows = useMemo<ReturnRow[]>(
        () =>
            [...filtered]
                .sort((a, b) => b.returnRate - a.returnRate)
                .slice(0, 5)
                .map((l) => ({
                    name: l.name,
                    returnRate: l.returnRate,
                    returnSessions: Math.round(l.returnSessions * multiplier),
                    avgReturnTime: l.avgReturnTime,
                    status: l.performance,
                })),
        [filtered, multiplier]
    );

    const coreRowModel = useMemo(() => getCoreRowModel<ReturnRow>(), []);

    const table = useReactTable({
        data: returnRows,
        columns: returnColumns,
        getCoreRowModel: coreRowModel,
    });

    const chartData = useMemo(
        () => buildChartData(totalReturns, RETURN_BASE_SHAPE, period, false, RETURN_TARGET),
        [totalReturns, period]
    );

    return (
        <div className="space-y-6">
            <PageHeader title="Return Analytics" showFilters />

            {/* KPI cards */}
            <section aria-label="Return KPIs">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {returnKPIs.map((kpi) => (
                        <KPICard key={kpi.title} {...kpi} />
                    ))}
                </div>
            </section>

            {/* Return trend chart — unified style */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Return Trend</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={chartData}
                                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="4 3"
                                    stroke="#cbd5e1"
                                    strokeOpacity={0.6}
                                    strokeWidth={0.75}
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={false}
                                    width={48}
                                    tickCount={5}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: "8px",
                                        border: "1px solid #e5e7eb",
                                        background: "#ffffff",
                                        fontSize: "13px",
                                    }}
                                />
                                <ReferenceLine
                                    y={chartData[0]?.target}
                                    stroke="#9ca3af"
                                    strokeDasharray="4 4"
                                    strokeOpacity={0.5}
                                    label={{
                                        value: "Target",
                                        position: "insideBottomRight",
                                        fontSize: 11,
                                        fill: "#9ca3af",
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#334155"
                                    strokeWidth={2.5}
                                    dot={{ fill: "#334155", r: 3, strokeWidth: 2, stroke: "#fff" }}
                                    activeDot={{ r: 5 }}
                                    name="Returns"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Top locations by return rate table */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                        Top {returnRows.length} Locations — Return Rate
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-lg border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((hg) => (
                                    <TableRow key={hg.id}>
                                        {hg.headers.map((header) => (
                                            <TableHead key={header.id} className="text-xs whitespace-nowrap">
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id}>
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} className="text-sm whitespace-nowrap">
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
