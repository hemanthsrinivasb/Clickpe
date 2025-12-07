"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Check, IndianRupee, Clock, Percent } from "lucide-react";
import { Product } from "@/types";

interface LoanCardProps {
    product: Product;
    isBestMatch?: boolean;
    onAskAI: (product: Product) => void;
}

export function LoanCard({ product, isBestMatch, onAskAI }: LoanCardProps) {
    // Dynamic Badges Logic
    const badges = [];
    if (product.rate_apr < 11) badges.push({ label: "Low APR", color: "bg-green-100 text-green-800" });
    if (product.processing_fee_pct === 0) badges.push({ label: "Zero Processing Fee", color: "bg-blue-100 text-blue-800" });
    if (product.prepayment_allowed) badges.push({ label: "No Prepayment Penalty", color: "bg-emerald-100 text-emerald-800" });
    if (product.disbursal_speed.toLowerCase().includes("instant") || product.disbursal_speed.toLowerCase().includes("hour")) {
        badges.push({ label: "Fast Disbursal", color: "bg-purple-100 text-purple-800" });
    }
    if (product.docs_level.toLowerCase().includes("none") || product.docs_level.toLowerCase().includes("digital")) {
        badges.push({ label: "Paperless", color: "bg-indigo-100 text-indigo-800" });
    }

    // Take top 3
    const displayBadges = badges.slice(0, 3);

    return (
        <Card className={`flex flex-col h-full border-2 transition-all hover:shadow-lg ${isBestMatch ? 'border-primary shadow-md relative overflow-hidden' : 'border-border'}`}>
            {isBestMatch && (
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg z-10">
                    Best Match
                </div>
            )}
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">{product.bank}</p>
                        <CardTitle className="text-xl font-bold line-clamp-1">{product.name}</CardTitle>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                    {displayBadges.map((b, i) => (
                        <Badge key={i} variant="secondary" className={b.color}>{b.label}</Badge>
                    ))}
                    {!displayBadges.length && <Badge variant="outline">Standard Offer</Badge>}
                </div>
            </CardHeader>
            <CardContent className="flex-1 pb-4">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">{product.summary}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                            <Percent className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Interest</p>
                            <p className="font-semibold">{product.rate_apr}%</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                            <Clock className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Tenure</p>
                            <p className="font-semibold">{product.tenure_min_months}-{product.tenure_max_months} mo</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                            <IndianRupee className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Min Income</p>
                            <p className="font-semibold">₹{(product.min_income / 1000).toFixed(0)}k</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                            <Check className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Credit Score</p>
                            <p className="font-semibold">{product.min_credit_score}+</p>
                        </div>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="pt-0">
                <Button className="w-full gap-2" onClick={() => onAskAI(product)}>
                    <MessageSquare className="w-4 h-4" />
                    Ask Advisor
                </Button>
            </CardFooter>
        </Card>
    );
}
