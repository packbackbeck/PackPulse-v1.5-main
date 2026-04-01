import { PageHeader } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HelpCircle, BookOpen, MessageCircle, Mail } from "lucide-react";

export default function HelpPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="Get Help" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                    {
                        icon: BookOpen,
                        title: "Documentation",
                        desc: "Browse our knowledge base and user guides.",
                    },
                    {
                        icon: MessageCircle,
                        title: "Live Chat",
                        desc: "Chat with our support team in real-time.",
                    },
                    {
                        icon: Mail,
                        title: "Contact Support",
                        desc: "Submit a ticket and we'll get back to you within 24 hours.",
                    },
                ].map((item) => (
                    <Card
                        key={item.title}
                        className="cursor-pointer transition-colors hover:border-primary/30"
                    >
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <item.icon className="h-4 w-4 text-primary/60" aria-hidden="true" />
                                {item.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="rounded-full bg-primary/10 p-4">
                        <HelpCircle className="h-8 w-8 text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold">Need assistance?</h3>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                        Our support team is available Monday–Friday, 09:00–18:00 CET.
                        Reach us at support@packpulse.io
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
