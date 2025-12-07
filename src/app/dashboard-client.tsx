"use client";

import { useState } from "react";
import { Product } from "@/types";
import { LoanCard } from "@/components/ui/loan-card";
import { AIAdvisor } from "@/components/ai-advisor";

interface DashboardClientProps {
    topProducts: Product[];
}

export function DashboardClient({ topProducts }: DashboardClientProps) {
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleAskAI = (product: Product) => {
        setSelectedProduct(product);
        setIsChatOpen(true);
    };

    const handleCloseChat = () => {
        setIsChatOpen(false);
        // Optional: clear selected product after animation, but simpler to keep it
    };

    return (
        <div className="md:p-8 p-4 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Top Picks for You</h2>
                    <p className="text-muted-foreground mt-1">
                        Based on your profile, here are the 5 best loans available today.
                    </p>
                </div>
            </div>

            {/* Best Match Section */}
            {topProducts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-6">
                    <div className="lg:col-span-3 h-full">
                        <LoanCard
                            product={topProducts[0]}
                            isBestMatch={true}
                            onAskAI={handleAskAI}
                        />
                    </div>
                    {/* Next 2 products */}
                    {topProducts.slice(1, 3).map((product) => (
                        <div key={product.id} className="lg:col-span-2 h-full">
                            <LoanCard product={product} onAskAI={handleAskAI} />
                        </div>
                    ))}
                </div>
            )}

            {/* Further Top Picks */}
            {topProducts.length > 3 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {topProducts.slice(3, 5).map((product) => (
                        <div key={product.id}>
                            <LoanCard product={product} onAskAI={handleAskAI} />
                        </div>
                    ))}
                </div>
            )}

            <AIAdvisor
                isOpen={isChatOpen}
                onClose={handleCloseChat}
                product={selectedProduct}
            />
        </div>
    );
}
