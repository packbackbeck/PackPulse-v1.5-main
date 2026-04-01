"use client";

import { createContext, useContext, useState, useMemo, type ReactNode } from "react";

export type TimePeriod = "Today" | "Last 7 Days" | "Last 14 Days" | "Last 30 Days";

interface TimePeriodCtx {
    period: TimePeriod;
    setPeriod: (p: TimePeriod) => void;
    /** Number of days the period represents */
    days: number;
    /** Multiplier relative to the base 7-day data (includes realistic variation) */
    multiplier: number;
}

/**
 * Multipliers include slight week-to-week variation so longer periods
 * don't produce exact multiples of the 7-day base (which looks fake).
 *
 * - Today:       ~1/7 × 0.93 ≈ 0.133 (not every day is average)
 * - Last 7 Days: exactly 1.0 (base data)
 * - Last 14 Days: ~1.92 instead of 2.0 (second week was slightly slower)
 * - Last 30 Days: ~4.05 instead of 4.29 (some weeks were quieter)
 */
const periodConfig: Record<TimePeriod, { days: number; multiplier: number }> = {
    "Today": { days: 1, multiplier: 0.133 },
    "Last 7 Days": { days: 7, multiplier: 1.0 },
    "Last 14 Days": { days: 14, multiplier: 1.92 },
    "Last 30 Days": { days: 30, multiplier: 4.05 },
};

const TimePeriodContext = createContext<TimePeriodCtx | null>(null);

export function TimePeriodProvider({ children }: { children: ReactNode }) {
    const [period, setPeriod] = useState<TimePeriod>("Last 7 Days");
    const { days, multiplier } = periodConfig[period];

    const value = useMemo(
        () => ({ period, setPeriod, days, multiplier }),
        [period, days, multiplier]
    );

    return (
        <TimePeriodContext.Provider value={value}>
            {children}
        </TimePeriodContext.Provider>
    );
}

export function useTimePeriod() {
    const ctx = useContext(TimePeriodContext);
    if (!ctx) throw new Error("useTimePeriod must be used within TimePeriodProvider");
    return ctx;
}

