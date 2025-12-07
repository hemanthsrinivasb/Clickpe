"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";

export function ProductFilters() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Local state for immediate feedback, debounced for URL update
    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [maxApr, setMaxApr] = useState(searchParams.get("maxApr") ? Number(searchParams.get("maxApr")) : 20);
    const [minIncome, setMinIncome] = useState(searchParams.get("minIncome") ? Number(searchParams.get("minIncome")) : 0);
    const [minCredit, setMinCredit] = useState(searchParams.get("minCredit") ? Number(searchParams.get("minCredit")) : 600);

    // Debounce effect or simple "Apply" button. 
    // Requirement: "Filters should be interactive... reflected in UI"
    // "Apply" button is cleaner for range sliders to avoid rapid re-fetches.

    const applyFilters = () => {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (maxApr < 20) params.set("maxApr", maxApr.toString());
        if (minIncome > 0) params.set("minIncome", minIncome.toString());
        if (minCredit > 600) params.set("minCreditScore", minCredit.toString());

        router.push(`/products?${params.toString()}`);
    };

    return (
        <Card className="h-fit">
            <CardHeader>
                <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Bank Search</Label>
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search bank..."
                            className="pl-8"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Max APR: {maxApr}%</Label>
                    <Slider
                        value={[maxApr]}
                        onValueChange={(val: number[]) => setMaxApr(val[0])}
                        min={8}
                        max={20}
                        step={0.5}
                    />
                </div>

                <div className="space-y-2">
                    <Label>Min Income: ₹{(minIncome / 1000).toFixed(0)}k</Label>
                    <Slider
                        value={[minIncome]}
                        onValueChange={(val: number[]) => setMinIncome(val[0])}
                        min={0}
                        max={100000}
                        step={5000}
                    />
                </div>

                <div className="space-y-2">
                    <Label>Min Credit Score: {minCredit}</Label>
                    <Slider
                        value={[minCredit]}
                        onValueChange={(val: number[]) => setMinCredit(val[0])}
                        min={600}
                        max={900}
                        step={10}
                    />
                </div>

                <Button className="w-full" onClick={applyFilters}>Apply Filters</Button>
            </CardContent>
        </Card>
    );
}
