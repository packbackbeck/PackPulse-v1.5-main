"use client";

import { useState, useMemo, memo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
// icons removed (insight callout removed)
import { mapMarkers } from "@/lib/mock-data";
import { useLocationPrefs } from "@/lib/location-context";
import "leaflet/dist/leaflet.css";

export const ActivityMap = memo(function ActivityMap() {
    const [filter, setFilter] = useState<"all" | "borrow" | "return">("all");
    const { isIncluded, selectedLocationId } = useLocationPrefs();

    const filtered = useMemo(() => mapMarkers.filter((m) => {
        const typeMatch = filter === "all" || m.type === filter;
        const locationMatch = selectedLocationId
            ? m.locationId === selectedLocationId
            : isIncluded(m.locationId);
        return typeMatch && locationMatch;
    }), [filter, selectedLocationId, isIncluded]);

    // Centre on the Netherlands
    const center: [number, number] = [52.15, 4.8];

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <CardTitle className="text-base">
                        Interactive Location Heatmap
                    </CardTitle>
                    <div className="flex gap-1.5">
                        <Button
                            variant={filter === "all" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFilter("all")}
                            className="h-7 text-xs"
                        >
                            All
                        </Button>
                        <Button
                            variant={filter === "return" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFilter("return")}
                            className="h-7 text-xs"
                        >
                            Returns
                        </Button>
                        <Button
                            variant={filter === "borrow" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFilter("borrow")}
                            className="h-7 text-xs"
                        >
                            Issues
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {/* Map */}
                <div className="h-80 w-full overflow-hidden rounded-lg border">
                    <MapContainer
                        center={center}
                        zoom={8}
                        scrollWheelZoom={false}
                        className="h-full w-full"
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {filtered.map((marker) => (
                            <CircleMarker
                                key={marker.id}
                                center={[marker.lat, marker.lng]}
                                radius={Math.max(6, marker.count / 5)}
                                pathOptions={{
                                    color: marker.type === "return" ? "#7c3aed" : "#2563eb",
                                    fillColor:
                                        marker.type === "return" ? "#7c3aed" : "#2563eb",
                                    fillOpacity: 0.6,
                                    weight: 2,
                                }}
                            >
                                <Popup>
                                    <div className="text-xs">
                                        <p className="font-semibold">{marker.location}</p>
                                        <p className="mt-1 text-muted-foreground">
                                            {marker.count} {marker.type === "return" ? "returns" : "issues"}
                                        </p>
                                    </div>
                                </Popup>
                            </CircleMarker>
                        ))}
                    </MapContainer>
                </div>
            </CardContent>
        </Card>
    );
});
