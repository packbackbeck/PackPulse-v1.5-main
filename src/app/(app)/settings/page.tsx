"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Settings,
    Bell,
    Shield,
    Palette,
    MapPin,
    Check,
    X,
    ChevronDown,
    FlaskConical,
    Target,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { locations, metricsRegistry } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import { useTargets } from "@/lib/target-context";

export default function SettingsPage() {
    const { includedIds, toggle, includeAll, excludeAll, isIncluded } =
        useLocationPrefs();
    const { targets, targetVisible, setTarget, toggleTargetVisible } = useTargets();
    const [testingOpen, setTestingOpen] = useState(false);

    const includedCount = includedIds.size;
    const totalCount = locations.length;

    return (
        <div className="space-y-6">
            <PageHeader title="Settings" />

            {/* ─── Regular Settings Stubs ──────────────────────────────────── */}
            <div className="grid gap-4 sm:grid-cols-2">
                {[
                    {
                        icon: Settings,
                        title: "General",
                        desc: "Manage your account settings, organization details, and preferences.",
                    },
                    {
                        icon: Bell,
                        title: "Notifications",
                        desc: "Configure email, push, and in-app notification preferences.",
                    },
                    {
                        icon: Shield,
                        title: "Security",
                        desc: "Two-factor authentication, API keys, and session management.",
                    },
                    {
                        icon: Palette,
                        title: "Appearance",
                        desc: "Theme preferences, branding, and dashboard customization.",
                    },
                ].map((item) => (
                    <Card
                        key={item.title}
                        className="cursor-pointer border-dashed transition-colors hover:border-primary/30"
                    >
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <item.icon
                                    className="h-4 w-4 text-primary/60"
                                    aria-hidden="true"
                                />
                                {item.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                {item.desc}
                            </p>
                            <Separator className="my-3" />
                            <p className="text-xs text-muted-foreground/60">
                                Coming soon
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ─── Metric Targets ──────────────────────────────────────────── */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Target className="h-4 w-4 text-primary/60" aria-hidden="true" />
                        Metric Targets
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Set target values and visibility for the dashed target line on each chart.
                    </p>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="divide-y">
                        {metricsRegistry.map((metric) => (
                            <div
                                key={metric.id}
                                className="flex items-center justify-between gap-4 py-2"
                            >
                                <span className="text-sm font-medium truncate min-w-0 flex-1">{metric.label}</span>
                                <div className="flex items-center gap-3 shrink-0">
                                    <input
                                        type="number"
                                        value={targets[metric.id] ?? 0}
                                        onChange={(e) => setTarget(metric.id, Number(e.target.value))}
                                        className="w-16 rounded border bg-background px-2 py-1 text-xs text-center tabular-nums focus:outline-none focus:ring-1 focus:ring-primary/30"
                                        min={0}
                                        step={metric.unit === "percent" ? 1 : 10}
                                    />
                                    <button
                                        onClick={() => toggleTargetVisible(metric.id)}
                                        className={`relative h-5 w-9 rounded-full transition-colors ${targetVisible[metric.id] !== false
                                            ? "bg-primary"
                                            : "bg-muted-foreground/20"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${targetVisible[metric.id] !== false
                                                    ? "translate-x-4"
                                                    : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* ─── Testing Functions (collapsible) ────────────────────────── */}
            <Card>
                <button
                    onClick={() => setTestingOpen(!testingOpen)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                    <div className="flex items-center gap-2">
                        <FlaskConical className="h-4 w-4 text-amber-500" aria-hidden="true" />
                        <span className="text-base font-semibold">Testing Functions</span>
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                            Dev
                        </span>
                    </div>
                    <ChevronDown
                        className={`h-4 w-4 text-muted-foreground transition-transform ${testingOpen ? "rotate-180" : ""
                            }`}
                    />
                </button>

                {testingOpen && (
                    <CardContent className="border-t pt-4">
                        {/* Location Management */}
                        <div className="space-y-3">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                                        <MapPin
                                            className="h-4 w-4 text-primary/60"
                                            aria-hidden="true"
                                        />
                                        Location Management
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Choose which locations appear on the dashboard.{" "}
                                        <span className="font-medium text-foreground">
                                            {includedCount} of {totalCount}
                                        </span>{" "}
                                        included.
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs"
                                        onClick={includeAll}
                                    >
                                        <Check className="mr-1 h-3 w-3" />
                                        Include All
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs"
                                        onClick={excludeAll}
                                    >
                                        <X className="mr-1 h-3 w-3" />
                                        Exclude All
                                    </Button>
                                </div>
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                                {locations.map((loc) => {
                                    const included = isIncluded(loc.id);
                                    return (
                                        <button
                                            key={loc.id}
                                            onClick={() => toggle(loc.id)}
                                            className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all ${included
                                                ? "border-primary/30 bg-primary/5"
                                                : "border-muted bg-muted/30 opacity-60"
                                                } hover:border-primary/40 hover:opacity-100`}
                                        >
                                            <span
                                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${included
                                                    ? "bg-primary text-primary-foreground"
                                                    : "border border-muted-foreground/30 bg-background"
                                                    }`}
                                            >
                                                {included && (
                                                    <Check className="h-3 w-3" />
                                                )}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium">
                                                    {loc.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {loc.returnRate}% return rate ·{" "}
                                                    {loc.borrowedThisWeek} borrowed
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </CardContent>
                )}
            </Card>
        </div>
    );
}
