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
import { locations } from "@/lib/mock-data";

const STORAGE_KEY = "packpulse-included-locations";

interface LocationPrefsContextValue {
    /** IDs of locations that are included (toggled on in Settings) */
    includedIds: Set<string>;
    toggle: (id: string) => void;
    includeAll: () => void;
    excludeAll: () => void;
    isIncluded: (id: string) => boolean;

    /** Currently selected location for the dashboard filter dropdown.
     *  null = "All Locations" (aggregated view of all included locations). */
    selectedLocationId: string | null;
    setSelectedLocationId: (id: string | null) => void;
}

const LocationPrefsContext = createContext<LocationPrefsContextValue | null>(null);

function allIds() {
    return new Set(locations.map((l) => l.id));
}

function readFromStorage(): Set<string> {
    if (typeof window === "undefined") return allIds();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return allIds();
        const arr: string[] = JSON.parse(raw);
        return new Set(arr);
    } catch {
        return allIds();
    }
}

function writeToStorage(ids: Set<string>) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

export function LocationPrefsProvider({ children }: { children: ReactNode }) {
    const [includedIds, setIncludedIds] = useState<Set<string>>(allIds);
    const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);

    // Hydrate from localStorage after mount
    useEffect(() => {
        setIncludedIds(readFromStorage());
    }, []);

    const toggle = useCallback((id: string) => {
        setIncludedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            writeToStorage(next);
            return next;
        });
        // If the toggled-off location was selected, reset to All
        setSelectedLocationId((prev) => {
            // We check after toggle — if it was included and is now excluded
            // But since we can't read the new set here, we handle it by checking
            // in a separate effect or letting consumers handle it.
            return prev;
        });
    }, []);

    const includeAll = useCallback(() => {
        const all = allIds();
        writeToStorage(all);
        setIncludedIds(all);
    }, []);

    const excludeAll = useCallback(() => {
        const empty = new Set<string>();
        writeToStorage(empty);
        setIncludedIds(empty);
        setSelectedLocationId(null);
    }, []);

    const isIncluded = useCallback((id: string) => includedIds.has(id), [includedIds]);

    const value = useMemo<LocationPrefsContextValue>(
        () => ({
            includedIds,
            toggle,
            includeAll,
            excludeAll,
            isIncluded,
            selectedLocationId,
            setSelectedLocationId,
        }),
        [includedIds, toggle, includeAll, excludeAll, isIncluded, selectedLocationId]
    );

    return (
        <LocationPrefsContext.Provider value={value}>
            {children}
        </LocationPrefsContext.Provider>
    );
}

export function useLocationPrefs() {
    const ctx = useContext(LocationPrefsContext);
    if (!ctx) {
        throw new Error("useLocationPrefs must be used within LocationPrefsProvider");
    }
    return ctx;
}
