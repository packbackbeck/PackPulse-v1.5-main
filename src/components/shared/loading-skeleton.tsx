import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function KPICardSkeleton() {
    return (
        <Card>
            <CardContent className="p-5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-2 h-7 w-16" />
                <Skeleton className="mt-1 h-3 w-36" />
                <Skeleton className="mt-2 h-3 w-28" />
            </CardContent>
        </Card>
    );
}

export function ChartSkeleton() {
    return (
        <Card>
            <CardContent className="p-6">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="mt-4 h-64 w-full rounded-lg" />
            </CardContent>
        </Card>
    );
}

export function TableSkeleton() {
    return (
        <Card>
            <CardContent className="p-6">
                <Skeleton className="h-5 w-48" />
                <div className="mt-4 space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-10 w-full" />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export function MapSkeleton() {
    return (
        <Card>
            <CardContent className="p-6">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="mt-4 h-80 w-full rounded-lg" />
            </CardContent>
        </Card>
    );
}
