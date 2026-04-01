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

const STORAGE_KEY = "packpulse-metric-targets";

/** Extract default target values from the first timeSeries entry of each metric */
function getDefaults() {
    const targets: Record<string, number> = {};
    const visible: Record<string, boolean> = {};
    for (const m of metricsRegistry) {
        targets[m.id] = m.timeSeries[0]?.target ?? 0;
        visible[m.id] = true;
    }
    return { targets, visible };
}

interface TargetContextValue {
    targets: Record<string, number>;
    targetVisible: Record<string, boolean>;
    setTarget: (metricId: string, value: number) => void;
    toggleTargetVisible: (metricId: string) => void;
}

const TargetContext = createContext<TargetContextValue | null>(null);

function readFromStorage() {
    if (typeof window === "undefined") return null;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as { targets: Record<string, number>; visible: Record<string, boolean> };
    } catch {
        return null;
    }
}

function writeToStorage(targets: Record<string, number>, visible: Record<string, boolean>) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ targets, visible }));
}

export function TargetProvider({ children }: { children: ReactNode }) {
    const defaults = getDefaults();
    const [targets, setTargets] = useState<Record<string, number>>(defaults.targets);
    const [targetVisible, setTargetVisible] = useState<Record<string, boolean>>(defaults.visible);

    useEffect(() => {
        const stored = readFromStorage();
        if (stored) {
            // Merge with defaults in case new metrics were added
            setTargets({ ...defaults.targets, ...stored.targets });
            setTargetVisible({ ...defaults.visible, ...stored.visible });
        }
    }, []);

    const setTarget = useCallback((metricId: string, value: number) => {
        setTargets((prev) => {
            const next = { ...prev, [metricId]: value };
            setTargetVisible((vis) => {
                writeToStorage(next, vis);
                return vis;
            });
            return next;
        });
    }, []);

    const toggleTargetVisible = useCallback((metricId: string) => {
        setTargetVisible((prev) => {
            const next = { ...prev, [metricId]: !prev[metricId] };
            setTargets((tgt) => {
                writeToStorage(tgt, next);
                return tgt;
            });
            return next;
        });
    }, []);

    const value = useMemo<TargetContextValue>(
        () => ({ targets, targetVisible, setTarget, toggleTargetVisible }),
        [targets, targetVisible, setTarget, toggleTargetVisible]
    );

    return (
        <TargetContext.Provider value={value}>
            {children}
        </TargetContext.Provider>
    );
}

export function useTargets() {
    const ctx = useContext(TargetContext);
    if (!ctx) throw new Error("useTargets must be used within TargetProvider");
    return ctx;
}
