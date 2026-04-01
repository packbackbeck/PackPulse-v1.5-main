import { PageHeader } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICardSkeleton } from "@/components/shared/loading-skeleton";
import { Gift, Star, Trophy, Users } from "lucide-react";

export default function RewardsPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Rewards System" />

            {/* Placeholder KPI row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                        <Users className="h-8 w-8 text-primary/40" aria-hidden="true" />
                        <p className="mt-2 text-sm font-medium text-muted-foreground">
                            Active Members
                        </p>
                        <p className="text-2xl font-bold">2,847</p>
                    </CardContent>
                </Card>
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                        <Star className="h-8 w-8 text-primary/40" aria-hidden="true" />
                        <p className="mt-2 text-sm font-medium text-muted-foreground">
                            Points Distributed
                        </p>
                        <p className="text-2xl font-bold">45,230</p>
                    </CardContent>
                </Card>
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                        <Trophy className="h-8 w-8 text-primary/40" aria-hidden="true" />
                        <p className="mt-2 text-sm font-medium text-muted-foreground">
                            Redemptions
                        </p>
                        <p className="text-2xl font-bold">312</p>
                    </CardContent>
                </Card>
                <KPICardSkeleton />
            </div>

            {/* Coming soon */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Rewards Program</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="rounded-full bg-primary/10 p-4">
                            <Gift className="h-8 w-8 text-primary" aria-hidden="true" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold">Coming Soon</h3>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            Manage loyalty tiers, reward redemptions, gamification rules,
                            and member engagement analytics from this page.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
