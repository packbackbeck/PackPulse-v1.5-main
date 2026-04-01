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

// ─── Issue table columns ─────────────────────────────────────────────────

interface BorrowRow {
    name: string;
    borrowedThisWeek: number;
    borrowedChangePercent: number;
    status: "Excellent" | "Good" | "Needs Attention" | "Critical";
}

const colHelper = createColumnHelper<BorrowRow>();

const borrowColumns = [
    colHelper.accessor("name", {
        header: "Location",
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    colHelper.accessor("borrowedThisWeek", {
        header: "Borrowed this Week",
        cell: (info) => <span>{info.getValue().toLocaleString()}</span>,
    }),
    colHelper.accessor("borrowedChangePercent", {
        header: "% vs Last Week",
        cell: (info) => {
            const val = info.getValue();
            const isUp = val >= 0;
            return (
                <div
                    className={`flex items-center gap-1 text-sm font-medium ${isUp ? "text-emerald-600" : "text-red-500"}`}
                >
                    {isUp ? (
                        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                        <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {isUp ? "+" : ""}
                    {val}%
                </div>
            );
        },
    }),
    colHelper.accessor("status", {
        header: "Status",
        cell: (info) => <StatusPill status={info.getValue()} />,
    }),
];

// Base shape proportions for realistic daily variation (from original issuedTimeSeries)
const ISSUE_BASE_SHAPE = [210, 285, 240, 310, 195, 268, 290];
const ISSUE_TARGET = 250;

// ─── Borrow page content ──────────────────────────────────────────────────

export default function BorrowPage() {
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

    // Compute KPIs dynamically from filtered locations, scaled by period
    const totalBorrowed = Math.round(filtered.reduce((s, l) => s + l.borrowedThisWeek, 0) * multiplier);
    const avgBorrowed = filtered.length
        ? Math.round(totalBorrowed / filtered.length)
        : 0;
    const best = filtered.length
        ? [...filtered].sort((a, b) => b.borrowedThisWeek - a.borrowedThisWeek)[0]
        : null;
    const weakest = filtered.length
        ? [...filtered].sort((a, b) => a.borrowedThisWeek - b.borrowedThisWeek)[0]
        : null;

    // Dynamic trend: weighted average of borrowedChangePercent across locations
    const weightedChange = filtered.length
        ? filtered.reduce((s, l) => s + l.borrowedChangePercent * l.borrowedThisWeek, 0) /
        filtered.reduce((s, l) => s + l.borrowedThisWeek, 0)
        : 0;
    const overallTrendPct = Math.round(weightedChange);
    const overallTrend: "up" | "down" = overallTrendPct >= 0 ? "up" : "down";
    const overallTrendStr = `${overallTrendPct >= 0 ? "+" : ""}${overallTrendPct}%`;

    const periodLabel = period === "Today" ? "today" : period === "Last 7 Days" ? "this week" : period === "Last 14 Days" ? "last 14 days" : "last 30 days";
    const trendLabel = period === "Today" ? "vs yesterday" : period === "Last 7 Days" ? "vs prior week" : period === "Last 14 Days" ? "vs prior 14 days" : "vs prior 30 days";

    const borrowKPIs = [
        {
            title: `Total Issued`,
            value: totalBorrowed.toLocaleString(),
            description: `Cups issued ${periodLabel}`,
            trend: overallTrend,
            trendValue: overallTrendStr,
            trendLabel,
        },
        {
            title: "Avg per Location",
            value: avgBorrowed.toLocaleString(),
            description: `Average per location`,
            trend: overallTrend,
            trendValue: overallTrendStr,
            trendLabel,
        },
        {
            title: "Best Location",
            value: best ? `${Math.round(best.borrowedThisWeek * multiplier)}` : "—",
            description: best ? best.name : "—",
            trend: (best && best.borrowedChangePercent >= 0 ? "up" : "down") as "up" | "down",
            trendValue: best ? `${best.borrowedChangePercent >= 0 ? "+" : ""}${best.borrowedChangePercent}%` : "",
            trendLabel,
        },
        {
            title: "Weakest Location",
            value: weakest ? `${Math.round(weakest.borrowedThisWeek * multiplier)}` : "—",
            description: weakest ? weakest.name : "—",
            trend: (weakest && weakest.borrowedChangePercent >= 0 ? "up" : "down") as "up" | "down",
            trendValue: weakest ? `${weakest.borrowedChangePercent >= 0 ? "+" : ""}${weakest.borrowedChangePercent}%` : "",
            trendLabel,
        },
    ];

    const borrowRows = useMemo<BorrowRow[]>(
        () =>
            [...filtered]
                .sort((a, b) => b.borrowedThisWeek - a.borrowedThisWeek)
                .slice(0, 5)
                .map((l) => ({
                    name: l.name,
                    borrowedThisWeek: Math.round(l.borrowedThisWeek * multiplier),
                    borrowedChangePercent: l.borrowedChangePercent,
                    status: l.performance,
                })),
        [filtered, multiplier]
    );

    const coreRowModel = useMemo(() => getCoreRowModel<BorrowRow>(), []);

    const table = useReactTable({
        data: borrowRows,
        columns: borrowColumns,
        getCoreRowModel: coreRowModel,
    });

    const chartData = useMemo(
        () => buildChartData(totalBorrowed, ISSUE_BASE_SHAPE, period, false, ISSUE_TARGET),
        [totalBorrowed, period]
    );

    return (
        <div className="space-y-6">
            <PageHeader title="Issue Analytics" showFilters />



            {/* KPI cards — dynamically computed from filtered locations */}
            <section aria-label="Issue KPIs">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {borrowKPIs.map((kpi) => (
                        <KPICard key={kpi.title} {...kpi} />
                    ))}
                </div>
            </section>

            {/* Line chart — unified style */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Issued Cups Trend</CardTitle>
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
                                    name="Issued"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Top 5 table */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                        Top {borrowRows.length} Locations — Issued Volume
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
