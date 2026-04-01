import { PackageOpen } from "lucide-react";

interface EmptyStateProps {
    title?: string;
    message?: string;
}

export function EmptyState({
    title = "No data available",
    message = "There's nothing to show right now. Check back later or adjust your filters.",
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-muted p-4">
                <PackageOpen className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">{message}</p>
        </div>
    );
}
