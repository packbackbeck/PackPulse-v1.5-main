"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Map, MapPin, Users } from "lucide-react";
import dynamic from "next/dynamic";
import { LocationsTable } from "@/components/dashboard/locations-table";
import { CustomerSatisfaction } from "@/components/dashboard/customer-satisfaction";
import { MapSkeleton } from "@/components/shared/loading-skeleton";

const ActivityMap = dynamic(
    () =>
        import("@/components/dashboard/activity-map").then((mod) => mod.ActivityMap),
    {
        ssr: false,
        loading: () => <MapSkeleton />,
    }
);

export function DashboardTabs() {
    return (
        <Tabs defaultValue="locations" className="space-y-4">
            <TabsList className="h-auto flex-wrap">
                <TabsTrigger value="locations" className="gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Locations
                </TabsTrigger>
                <TabsTrigger value="satisfaction" className="gap-1.5">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Customer Satisfaction
                </TabsTrigger>
                <TabsTrigger value="map" className="gap-1.5">
                    <Map className="h-3.5 w-3.5" aria-hidden="true" />
                    Activity Map
                </TabsTrigger>
            </TabsList>

            <TabsContent value="locations" forceMount className="data-[state=inactive]:hidden">
                <LocationsTable />
            </TabsContent>

            <TabsContent value="satisfaction" forceMount className="data-[state=inactive]:hidden">
                <CustomerSatisfaction />
            </TabsContent>

            <TabsContent value="map">
                <ActivityMap />
            </TabsContent>
        </Tabs>
    );
}
