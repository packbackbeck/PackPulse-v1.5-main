"use client";

import { useState, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/header";
import { locations, metricsRegistry } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import {
    FileSpreadsheet,
    FileText,
    FileDown,
    Calendar,
    Download,
    CheckCircle2,
} from "lucide-react";

/* ─── Types ─────────────────────────────────────────────────────────────────── */

type ReportPeriod = "Today" | "Last 7 Days" | "Last 14 Days" | "Last 30 Days";
type ExportFormat = "csv" | "docx" | "pdf";

const PERIODS: ReportPeriod[] = ["Today", "Last 7 Days", "Last 14 Days", "Last 30 Days"];

/* ─── Build report rows from locations ─────────────────────────────────────── */

function buildRows(
    locs: typeof locations,
    period: ReportPeriod,
) {
    const mult =
        period === "Today" ? 1 / 7
            : period === "Last 14 Days" ? 2
                : period === "Last 30 Days" ? 4.3
                    : 1;

    return locs.map((l) => ({
        location: l.name,
        issued: Math.round(l.borrowedThisWeek * mult),
        returned: Math.round(l.borrowedThisWeek * mult * (l.returnRate / 100)),
        returnRate: l.returnRate,
        avgReuseCycle: l.avgReuseCycle,
        co2Saved: +(l.co2Saved * mult).toFixed(1),
        performance: l.performance,
    }));
}

/* ─── CSV ───────────────────────────────────────────────────────────────────── */

function downloadCSV(rows: ReturnType<typeof buildRows>, period: string) {
    const headers = ["Location", "Issued", "Returned", "Return Rate (%)", "Avg Reuse Cycle", "CO₂ Saved (kg)", "Performance"];
    const csv = [
        headers.join(","),
        ...rows.map((r) =>
            [
                `"${r.location}"`,
                r.issued,
                r.returned,
                r.returnRate,
                r.avgReuseCycle,
                r.co2Saved,
                r.performance,
            ].join(",")
        ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    triggerDownload(blob, `PackPulse_Report_${period.replace(/ /g, "_")}.csv`);
}

/* ─── PDF ───────────────────────────────────────────────────────────────────── */

async function downloadPDF(rows: ReturnType<typeof buildRows>, period: string) {
    const { default: jsPDF } = await import("jspdf");
    await import("jspdf-autotable");

    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(18);
    doc.text("PackPulse Report", 14, 18);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Period: ${period}  •  Generated: ${new Date().toLocaleDateString()}`, 14, 26);

    const headers = ["Location", "Issued", "Returned", "Return Rate (%)", "Avg Reuse", "CO₂ (kg)", "Performance"];
    const body = rows.map((r) => [
        r.location,
        r.issued,
        r.returned,
        `${r.returnRate}%`,
        r.avgReuseCycle,
        r.co2Saved,
        r.performance,
    ]);

    (doc as unknown as { autoTable: (opts: Record<string, unknown>) => void }).autoTable({
        head: [headers],
        body,
        startY: 32,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    doc.save(`PackPulse_Report_${period.replace(/ /g, "_")}.pdf`);
}

/* ─── DOCX ──────────────────────────────────────────────────────────────────── */

async function downloadDOCX(rows: ReturnType<typeof buildRows>, period: string) {
    const docx = await import("docx");
    const { saveAs } = await import("file-saver");

    const headerRow = new docx.TableRow({
        tableHeader: true,
        children: ["Location", "Issued", "Returned", "Return Rate", "Avg Reuse", "CO₂ (kg)", "Performance"].map(
            (h) =>
                new docx.TableCell({
                    shading: { fill: "1e293b" },
                    children: [new docx.Paragraph({ children: [new docx.TextRun({ text: h, bold: true, color: "ffffff", size: 20 })] })],
                    verticalAlign: docx.VerticalAlign.CENTER,
                })
        ),
    });

    const dataRows = rows.map(
        (r) =>
            new docx.TableRow({
                children: [
                    r.location,
                    String(r.issued),
                    String(r.returned),
                    `${r.returnRate}%`,
                    String(r.avgReuseCycle),
                    String(r.co2Saved),
                    r.performance,
                ].map(
                    (val) =>
                        new docx.TableCell({
                            children: [new docx.Paragraph({ children: [new docx.TextRun({ text: val, size: 20 })] })],
                            verticalAlign: docx.VerticalAlign.CENTER,
                        })
                ),
            })
    );

    const doc = new docx.Document({
        sections: [
            {
                children: [
                    new docx.Paragraph({
                        children: [new docx.TextRun({ text: "PackPulse Report", bold: true, size: 36 })],
                        spacing: { after: 120 },
                    }),
                    new docx.Paragraph({
                        children: [
                            new docx.TextRun({ text: `Period: ${period}  •  Generated: ${new Date().toLocaleDateString()}`, italics: true, size: 22, color: "666666" }),
                        ],
                        spacing: { after: 300 },
                    }),
                    new docx.Table({
                        rows: [headerRow, ...dataRows],
                        width: { size: 100, type: docx.WidthType.PERCENTAGE },
                    }),
                ],
            },
        ],
    });

    const buffer = await docx.Packer.toBlob(doc);
    saveAs(buffer, `PackPulse_Report_${period.replace(/ /g, "_")}.docx`);
}

/* ─── Helper ────────────────────────────────────────────────────────────────── */

function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

/* ─── Format cards ──────────────────────────────────────────────────────────── */

interface FormatOption {
    format: ExportFormat;
    label: string;
    description: string;
    icon: typeof FileSpreadsheet;
}

const FORMAT_OPTIONS: FormatOption[] = [
    { format: "csv", label: "CSV Spreadsheet", description: "Import into Excel or Google Sheets", icon: FileSpreadsheet },
    { format: "pdf", label: "PDF Document", description: "Formatted report with tables", icon: FileDown },
    { format: "docx", label: "Word Document", description: "Editable .docx report", icon: FileText },
];

/* ─── Page ──────────────────────────────────────────────────────────────────── */

export default function ReportingPage() {
    const { isIncluded, selectedLocationId } = useLocationPrefs();
    const [period, setPeriod] = useState<ReportPeriod>("Last 7 Days");
    const [downloading, setDownloading] = useState<ExportFormat | null>(null);
    const [lastDownloaded, setLastDownloaded] = useState<ExportFormat | null>(null);

    const filtered = selectedLocationId
        ? locations.filter((l) => l.id === selectedLocationId)
        : locations.filter((l) => isIncluded(l.id));

    const rows = useMemo(() => buildRows(filtered, period), [filtered, period]);

    const handleDownload = useCallback(
        async (format: ExportFormat) => {
            setDownloading(format);
            setLastDownloaded(null);
            try {
                if (format === "csv") downloadCSV(rows, period);
                else if (format === "pdf") await downloadPDF(rows, period);
                else await downloadDOCX(rows, period);
                setLastDownloaded(format);
            } finally {
                setDownloading(null);
            }
        },
        [rows, period]
    );

    /* ─── summary KPIs for preview ────────────────────────────────────────── */
    const totalIssued = rows.reduce((s, r) => s + r.issued, 0);
    const totalReturned = rows.reduce((s, r) => s + r.returned, 0);
    const avgReturn = rows.length
        ? Math.round(rows.reduce((s, r) => s + r.returnRate, 0) / rows.length)
        : 0;
    const totalCO2 = +rows.reduce((s, r) => s + r.co2Saved, 0).toFixed(1);

    return (
        <div className="space-y-6">
            <PageHeader title="Reporting" showFilters />

            {/* ─── Period selector ─────────────────────────────────────────── */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Calendar className="h-4 w-4 text-primary/60" />
                        Report Period
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {PERIODS.map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${period === p
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "border bg-muted/50 text-muted-foreground hover:bg-accent hover:text-foreground"
                                    }`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* ─── Preview summary ────────────────────────────────────────── */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                    { label: "Total Issued", value: totalIssued.toLocaleString() },
                    { label: "Total Returned", value: totalReturned.toLocaleString() },
                    { label: "Avg Return Rate", value: `${avgReturn}%` },
                    { label: "CO₂ Saved", value: `${totalCO2} kg` },
                ].map((kpi) => (
                    <Card key={kpi.label}>
                        <CardContent className="pt-4 pb-3 px-4">
                            <p className="text-xs text-muted-foreground">{kpi.label}</p>
                            <p className="text-xl font-bold tabular-nums">{kpi.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ─── Data preview ────────────────────────────────────────────── */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Data Preview</CardTitle>
                    <p className="text-xs text-muted-foreground">
                        {rows.length} location{rows.length !== 1 ? "s" : ""} • {period}
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40">
                                    {["Location", "Issued", "Returned", "Return %", "Reuse", "CO₂", "Status"].map(
                                        (h) => (
                                            <th
                                                key={h}
                                                className="px-3 py-2 text-left text-xs font-medium text-muted-foreground whitespace-nowrap"
                                            >
                                                {h}
                                            </th>
                                        )
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {rows.map((r) => (
                                    <tr key={r.location} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-3 py-2 font-medium whitespace-nowrap">{r.location}</td>
                                        <td className="px-3 py-2 tabular-nums">{r.issued}</td>
                                        <td className="px-3 py-2 tabular-nums">{r.returned}</td>
                                        <td className={`px-3 py-2 tabular-nums font-medium ${r.returnRate >= 85 ? "text-emerald-600" : r.returnRate >= 75 ? "text-amber-600" : "text-red-500"
                                            }`}>
                                            {r.returnRate}%
                                        </td>
                                        <td className="px-3 py-2 tabular-nums">{r.avgReuseCycle}×</td>
                                        <td className="px-3 py-2 tabular-nums">{r.co2Saved}</td>
                                        <td className="px-3 py-2">
                                            <span
                                                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${r.performance === "Excellent"
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : r.performance === "Good"
                                                            ? "bg-blue-100 text-blue-700"
                                                            : r.performance === "Needs Attention"
                                                                ? "bg-amber-100 text-amber-700"
                                                                : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {r.performance}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* ─── Export cards ────────────────────────────────────────────── */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Download className="h-4 w-4 text-primary/60" />
                        Download Report
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Export the data above in the format you need.
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {FORMAT_OPTIONS.map(({ format, label, description, icon: Icon }) => {
                            const isLoading = downloading === format;
                            const justDone = lastDownloaded === format && !isLoading;
                            return (
                                <button
                                    key={format}
                                    onClick={() => handleDownload(format)}
                                    disabled={isLoading}
                                    className="group flex items-center gap-4 rounded-xl border bg-card p-4 text-left transition-all hover:border-primary/30 hover:shadow-sm disabled:opacity-60"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                                        {justDone ? (
                                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                        ) : (
                                            <Icon className="h-5 w-5" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold">{label}</p>
                                        <p className="text-xs text-muted-foreground truncate">{description}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
