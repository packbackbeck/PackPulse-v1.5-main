"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
    type ReactNode,
} from "react";
import { metricsRegistry } from "@/lib/mock-data";

const STORAGE_KEY = "packpulse-active-metrics";

/** These three metrics are always shown and cannot be removed */
export const FIXED_METRICS = ["total-borrows", "total-returns", "return-rate"];

/** Card display order — Total Issued first */

const DEFAULT_METRICS = ["total-borrows", "total-returns", "return-rate", "avg-reuse-cycle"];

/** Curated comparison palette — one color per card slot */
export const COMPARE_COLORS = ["#2563eb", "#16a34a", "#d97706", "#e11d48"] as const;

interface MetricsPrefsContextValue {
    /** Ordered list of active metric IDs shown as KPI cards */
    activeMetricIds: string[];
    /** Currently selected metric for the trend chart (null = none) */
    selectedMetricId: string | null;
    toggleMetric: (id: string) => void;
    selectMetric: (id: string | null) => void;

    /** Compare mode */
    compareMode: boolean;
    comparedMetricIds: string[];
    toggleCompareMode: () => void;
    toggleCompareMetric: (id: string) => void;
    setComparedMetrics: (ids: string[]) => void;
    /** Get the assigned color for a metric in compare mode (or null) */
    getCompareColor: (id: string) => string | null;
}

const MetricsPrefsContext = createContext<MetricsPrefsContextValue | null>(null);

function readFromStorage(): string[] {
    if (typeof window === "undefined") return DEFAULT_METRICS;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_METRICS;
        const arr: string[] = JSON.parse(raw);
        const validIds = new Set(metricsRegistry.map((m) => m.id));
        const filtered = arr.filter((id) => validIds.has(id));
        // Enforce fixed metrics in canonical order at the front
        const nonFixed = filtered.filter((id) => !FIXED_METRICS.includes(id));
        const result = [...FIXED_METRICS, ...nonFixed];
        return result.length ? result : DEFAULT_METRICS;
    } catch {
        return DEFAULT_METRICS;
    }
}

function writeToStorage(ids: string[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function MetricsPrefsProvider({ children }: { children: ReactNode }) {
    const [activeMetricIds, setActiveMetricIds] = useState<string[]>(DEFAULT_METRICS);
    // Auto-select the first metric so chart shows by default
    const [selectedMetricId, setSelectedMetricId] = useState<string | null>("total-borrows");
    const [compareMode, setCompareMode] = useState(false);
    const [comparedMetricIds, setComparedMetricIds] = useState<string[]>([]);

    useEffect(() => {
        setActiveMetricIds(readFromStorage());
    }, []);

    const toggleMetric = useCallback((id: string) => {
        // Prevent removing fixed metrics
        if (FIXED_METRICS.includes(id)) return;

        setActiveMetricIds((prev) => {
            const next = prev.includes(id)
                ? prev.filter((m) => m !== id)
                : [...prev, id];
            writeToStorage(next);
            return next;
        });
        setSelectedMetricId((prev) => (prev === id ? null : prev));
        setComparedMetricIds((prev) => prev.filter((m) => m !== id));
    }, []);

    const selectMetric = useCallback((id: string | null) => {
        setSelectedMetricId((prev) => (prev === id ? null : id));
    }, []);

    const toggleCompareMode = useCallback(() => {
        setCompareMode((prev) => {
            if (!prev) {
                setSelectedMetricId((sel) => {
                    if (sel) setComparedMetricIds([sel]);
                    return sel;
                });
            } else {
                setComparedMetricIds((compared) => {
                    if (compared.length > 0) {
                        setSelectedMetricId(compared[0]);
                    }
                    return [];
                });
            }
            return !prev;
        });
    }, []);

    const toggleCompareMetric = useCallback((id: string) => {
        setComparedMetricIds((prev) => {
            if (prev.includes(id)) {
                return prev.filter((m) => m !== id);
            }
            if (prev.length >= 4) return prev;
            return [...prev, id];
        });
    }, []);

    const setComparedMetricsAction = useCallback((ids: string[]) => {
        setComparedMetricIds(ids);
        setCompareMode(true);
    }, []);

    const getCompareColor = useCallback((id: string) => {
        const idx = comparedMetricIds.indexOf(id);
        return idx >= 0 ? COMPARE_COLORS[idx] : null;
    }, [comparedMetricIds]);

    const value = useMemo<MetricsPrefsContextValue>(
        () => ({
            activeMetricIds,
            selectedMetricId,
            toggleMetric,
            selectMetric,
            compareMode,
            comparedMetricIds,
            toggleCompareMode,
            toggleCompareMetric,
            setComparedMetrics: setComparedMetricsAction,
            getCompareColor,
        }),
        [
            activeMetricIds,
            selectedMetricId,
            toggleMetric,
            selectMetric,
            compareMode,
            comparedMetricIds,
            toggleCompareMode,
            toggleCompareMetric,
            setComparedMetricsAction,
            getCompareColor,
        ]
    );

    return (
        <MetricsPrefsContext.Provider value={value}>
            {children}
        </MetricsPrefsContext.Provider>
    );
}

export function useMetricsPrefs() {
    const ctx = useContext(MetricsPrefsContext);
    if (!ctx) throw new Error("useMetricsPrefs must be used within MetricsPrefsProvider");
    return ctx;
}
