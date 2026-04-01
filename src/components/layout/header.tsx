"use client";

import { MobileNav } from "@/components/layout/sidebar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useState } from "react";
import { Settings2 } from "lucide-react";
import { locations, metricsRegistry } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import { useMetricsPrefs, FIXED_METRICS } from "@/lib/metrics-context";
import { useTimePeriod, type TimePeriod } from "@/lib/time-period-context";

interface PageHeaderProps {
    title?: string;
    subtitle?: string;
    showFilters?: boolean;
    showMetrics?: boolean;
}

const timePeriods: TimePeriod[] = ["Today", "Last 7 Days", "Last 14 Days", "Last 30 Days"];

export function PageHeader({ title, subtitle, showFilters = false, showMetrics = false }: PageHeaderProps) {
    const { isIncluded, selectedLocationId, setSelectedLocationId } =
        useLocationPrefs();
    const { activeMetricIds, toggleMetric } = useMetricsPrefs();
    const { period, setPeriod } = useTimePeriod();
    const [metricsOpen, setMetricsOpen] = useState(false);

    const includedLocations = locations.filter((l) => isIncluded(l.id));
    const hasHeading = title || subtitle;

    return (
        <div className="space-y-3">
            {hasHeading && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <MobileNav />
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                            {subtitle && (
                                <p className="text-sm text-muted-foreground">{subtitle}</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showFilters && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Left: Time period pills */}
                    <div className="flex items-center gap-2">
                        {!hasHeading && <MobileNav />}
                        <div className="flex items-center rounded-lg border bg-muted/30 p-0.5">
                            {timePeriods.map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPeriod(p)}
                                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-all ${period === p
                                        ? "bg-background text-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Location dropdown + Select Metrics button */}
                    <div className="flex items-center gap-2">
                        <Select
                            value={selectedLocationId ?? "all"}
                            onValueChange={(v) =>
                                setSelectedLocationId(v === "all" ? null : v)
                            }
                        >
                            <SelectTrigger className="w-auto min-w-[180px] h-9 text-sm" aria-label="Filter by location">
                                <SelectValue placeholder="Location" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Locations</SelectItem>
                                {includedLocations.map((loc) => (
                                    <SelectItem key={loc.id} value={loc.id}>
                                        {loc.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {showMetrics && (
                            <Popover open={metricsOpen} onOpenChange={setMetricsOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        className="inline-flex h-9 items-center gap-1.5 rounded-md border bg-background px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                        aria-label="Select metrics"
                                    >
                                        <Settings2 className="h-4 w-4" />
                                        <span className="hidden sm:inline">Metrics</span>
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-72" align="end">
                                    <div className="space-y-3">
                                        <div>
                                            <h4 className="font-medium text-sm">Dashboard Metrics</h4>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                Toggle which KPIs appear on your dashboard
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            {metricsRegistry
                                                .filter((metric) => !FIXED_METRICS.includes(metric.id))
                                                .map((metric) => {
                                                    const isActive = activeMetricIds.includes(metric.id);
                                                    return (
                                                        <button
                                                            key={metric.id}
                                                            onClick={() => toggleMetric(metric.id)}
                                                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${isActive
                                                                    ? "bg-primary/10 text-foreground"
                                                                    : "text-muted-foreground hover:bg-muted"
                                                                }`}
                                                        >
                                                            <div
                                                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${isActive
                                                                        ? "border-primary bg-primary text-primary-foreground"
                                                                        : "border-muted-foreground/30"
                                                                    }`}
                                                            >
                                                                {isActive && (
                                                                    <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                                                                        <path
                                                                            d="M2 6l3 3 5-5"
                                                                            stroke="currentColor"
                                                                            strokeWidth="2"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                        />
                                                                    </svg>
                                                                )}
                                                            </div>
                                                            <div className="text-left">
                                                                <span className="font-medium">{metric.label}</span>
                                                                <span className="ml-1.5 text-xs text-muted-foreground">
                                                                    ({metric.unit})
                                                                </span>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
