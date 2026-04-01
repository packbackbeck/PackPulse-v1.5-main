"use client";

import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { costSavings } from "@/lib/mock-data";

export function CostImpact() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {costSavings.map((item) => (
                <Card key={item.title} className="transition-shadow hover:shadow-md">
                    <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    {item.title}
                                </p>
                                <p className="mt-1 text-2xl font-bold tracking-tight">
                                    {item.value}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {item.description}
                                </p>
                            </div>
                            <div className="rounded-lg bg-emerald-50 p-2 dark:bg-emerald-950">
                                <TrendingUp className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            </div>
                        </div>
                        <p className="mt-2 text-xs font-medium text-emerald-600">
                            {item.trendValue}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
