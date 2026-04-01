"use client";

import { useMemo } from "react";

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
import { Progress } from "@/components/ui/progress";
import { StatusPill } from "@/components/shared/status-pill";
import { locations, type Location } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";

const columnHelper = createColumnHelper<Location>();

const columns = [
    columnHelper.accessor("name", {
        header: "Location",
        cell: (info) => (
            <span className="font-medium">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor("returnRate", {
        header: "Return Rate",
        cell: (info) => {
            const val = info.getValue();
            return (
                <div className="flex items-center gap-2">
                    <Progress value={val} className="h-2 w-20" />
                    <span className="text-sm text-muted-foreground">{val}%</span>
                </div>
            );
        },
    }),
    columnHelper.accessor("avgReuseCycle", {
        header: "Avg Reuse Cycle",
        cell: (info) => <span>{info.getValue()}x</span>,
    }),
    columnHelper.accessor("returnSessions", {
        header: "Return Sessions",
        cell: (info) => <span>{info.getValue().toLocaleString()}</span>,
    }),
    columnHelper.accessor("avgReturnTime", {
        header: "Avg Return Time",
        cell: (info) => <span>{info.getValue()}</span>,
    }),
    columnHelper.accessor("performance", {
        header: "Performance",
        cell: (info) => <StatusPill status={info.getValue()} />,
    }),
];

export function LocationsTable() {
    const { isIncluded, selectedLocationId } = useLocationPrefs();
    const filteredLocations = useMemo(
        () => selectedLocationId
            ? locations.filter((l) => l.id === selectedLocationId)
            : locations.filter((l) => isIncluded(l.id)),
        [selectedLocationId, isIncluded]
    );

    const table = useReactTable({
        data: filteredLocations,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-base">Location Overview</CardTitle>
                {/* Filter chips row */}
                <div className="mt-2 flex flex-wrap gap-2">
                    {["Last week", "All regions", "All locations", "All package types"].map(
                        (chip) => (
                            <span
                                key={chip}
                                className="rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground"
                            >
                                {chip}
                            </span>
                        )
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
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
    );
}
