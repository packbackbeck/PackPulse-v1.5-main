"use client";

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
import {
    customerSatisfactionKPIs,
    customerSatisfactionData,
    locations,
} from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import { Info, Star } from "lucide-react";

export function CustomerSatisfaction() {
    const { isIncluded, selectedLocationId } = useLocationPrefs();
    const includedNames = selectedLocationId
        ? new Set(
            locations
                .filter((l) => l.id === selectedLocationId)
                .map((l) => l.name)
        )
        : new Set(
            locations.filter((l) => isIncluded(l.id)).map((l) => l.name)
        );
    const filteredSatisfaction = customerSatisfactionData.filter((row) =>
        includedNames.has(row.location)
    );

    // Dynamic Top Location from filtered satisfaction data
    const topSatisfaction = filteredSatisfaction.length
        ? [...filteredSatisfaction].sort((a, b) => b.avgRating - a.avgRating)[0]
        : null;

    return (
        <div className="space-y-4">
            {/* Info callout */}
            <div className="flex items-start gap-2 rounded-lg bg-primary/5 px-4 py-3 text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-muted-foreground">
                    Loyalty program increased guest satisfaction by{" "}
                    <span className="font-medium text-foreground">10%</span> across all
                    participating locations this quarter.
                </p>
            </div>

            {/* KPI cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {customerSatisfactionKPIs.slice(0, 3).map((kpi) => (
                    <KPICard key={kpi.title} {...kpi} />
                ))}
                <KPICard
                    title="Top Location"
                    value={topSatisfaction ? `${topSatisfaction.avgRating}★` : "—"}
                    description={topSatisfaction ? topSatisfaction.location : "—"}
                    trend="neutral"
                    trendValue=""
                    trendLabel="consistent"
                />
            </div>

            {/* Top 5 table */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                        Top 5 NL Locations
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-xs">Location</TableHead>
                                    <TableHead className="text-xs">Avg Rating</TableHead>
                                    <TableHead className="text-xs"># of Responses</TableHead>
                                    <TableHead className="text-xs">This Week</TableHead>
                                    <TableHead className="text-xs">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSatisfaction.map((row) => (
                                    <TableRow key={row.location}>
                                        <TableCell className="text-sm font-medium whitespace-nowrap">
                                            {row.location}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            <div className="flex items-center gap-1">
                                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                                {row.avgRating}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {row.totalResponses.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {row.responsesThisWeek}
                                        </TableCell>
                                        <TableCell>
                                            <StatusPill status={row.status} />
                                        </TableCell>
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
