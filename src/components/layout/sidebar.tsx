"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, WalletCards, PieChart, Settings, LogOut } from "lucide-react";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/",
        color: "text-sky-500",
    },
    {
        label: "All Products",
        icon: WalletCards,
        href: "/products",
        color: "text-violet-500",
    },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-[#111827] text-white">
            <div className="px-3 py-2 flex-1">
                <Link href="/" className="flex items-center pl-3 mb-14">
                    <div className="relative w-8 h-8 mr-4">
                        {/* Simple Logo Placeholder */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-pink-500 to-violet-500 rounded-lg animate-pulse" />
                    </div>
                    <h1 className="text-2xl font-bold">
                        Loan<span className="text-pink-500">Picks</span>
                    </h1>
                </Link>
                <div className="space-y-1">
                    {routes.map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                                pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
                            )}
                        >
                            <div className="flex items-center flex-1">
                                <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                                {route.label}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="px-3 py-2">
                <div className="flex items-center p-3 text-sm text-zinc-400 hover:text-white cursor-pointer hover:bg-white/10 rounded-lg transition">
                    <Settings className="h-5 w-5 mr-3" />
                    Settings
                </div>
                <div className="flex items-center p-3 text-sm text-zinc-400 hover:text-white cursor-pointer hover:bg-white/10 rounded-lg transition">
                    <LogOut className="h-5 w-5 mr-3" />
                    Logout
                </div>
            </div>
        </div>
    );
}
