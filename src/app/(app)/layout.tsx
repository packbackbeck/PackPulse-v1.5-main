"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { LocationPrefsProvider } from "@/lib/location-context";
import { MetricsPrefsProvider } from "@/lib/metrics-context";
import { TimePeriodProvider } from "@/lib/time-period-context";
import { TargetProvider } from "@/lib/target-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // Prevent Radix UI aria-controls ID mismatch between SSR and client
    if (!mounted) {
        return (
            <div className="min-h-screen">
                <div className="lg:pl-60">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" />
                </div>
            </div>
        );
    }

    return (
        <LocationPrefsProvider>
            <MetricsPrefsProvider>
                <TimePeriodProvider>
                    <TargetProvider>
                        <div className="min-h-screen">
                            <Sidebar />
                            <main className="lg:pl-60">
                                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                                    {children}
                                </div>
                            </main>
                        </div>
                    </TargetProvider>
                </TimePeriodProvider>
            </MetricsPrefsProvider>
        </LocationPrefsProvider>
    );
}

