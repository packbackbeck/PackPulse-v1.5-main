"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Gift,
    FileBarChart,
    Settings,
    HelpCircle,
    Menu,
    X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";



interface NavItem {
    label: string;
    href: string;
    icon?: LucideIcon;
    customIcon?: ReactNode;
    customIconActive?: ReactNode;
}

const mainNavItems: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    {
        label: "Issue", href: "/issue",
        customIcon: <Image src="/Cup_Min.png" alt="Issue" width={18} height={18} className="shrink-0" />,
        customIconActive: <Image src="/Cup_Min_Sel.png" alt="Issue" width={18} height={18} className="shrink-0" />,
    },
    {
        label: "Return", href: "/return",
        customIcon: <Image src="/Cup_Plus.png" alt="Return" width={18} height={18} className="shrink-0" />,
        customIconActive: <Image src="/Cup_Plus_Sel.png" alt="Return" width={18} height={18} className="shrink-0" />,
    },
    { label: "Reporting", href: "/reporting", icon: FileBarChart },
    { label: "Rewards", href: "/rewards", icon: Gift },
];

const bottomNavItems: NavItem[] = [
    { label: "Settings", href: "/settings", icon: Settings },
    { label: "Get Help", href: "/help", icon: HelpCircle },
];

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
    const isActive =
        pathname === item.href ||
        (item.href !== "/dashboard" && pathname.startsWith(item.href));
    const [hovered, setHovered] = useState(false);
    const Icon = item.icon;
    const showActiveIcon = (isActive || hovered) && item.customIconActive;

    return (
        <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
            aria-current={isActive ? "page" : undefined}
        >
            {Icon ? (
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            ) : (
                <span className="shrink-0" aria-hidden="true">
                    {showActiveIcon ? item.customIconActive : item.customIcon}
                </span>
            )}
            {item.label}
        </Link>
    );
}

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
    const pathname = usePathname();

    return (
        <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex items-center gap-2.5 px-5 py-5">
                <Image
                    src="/PackPulse_logo.png"
                    alt="PackPulse logo"
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-lg"
                />
                <span className="text-lg font-bold tracking-tight">PackPulse</span>
            </div>

            <Separator />

            {/* Main nav links */}
            <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
                {mainNavItems.map((item) => (
                    <NavLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
                ))}
            </nav>

            {/* Bottom utility links */}
            <div className="space-y-1 px-3 pb-2">
                {bottomNavItems.map((item) => (
                    <NavLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
                ))}
            </div>

            <Separator />

            {/* User card */}
            <div className="p-4">
                <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                    <Avatar className="h-9 w-9 border">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                            BP
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">Beck Praat</p>
                        <p className="truncate text-xs text-muted-foreground">Admin</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function Sidebar() {
    return (
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:border-r lg:bg-sidebar">
            <NavContent />
        </aside>
    );
}

export function MobileNav() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Open navigation menu"
                >
                    <Menu className="h-5 w-5" />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-60 p-0">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <NavContent onNavigate={() => setOpen(false)} />
            </SheetContent>
        </Sheet>
    );
}
