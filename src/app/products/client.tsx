"use client";

import { useState } from "react";
import { Product } from "@/types";
import { LoanCard } from "@/components/ui/loan-card";
import { AIAdvisor } from "@/components/ai-advisor";

interface ProductsPageClientProps {
    products: Product[];
}

export function ProductsPageClient({ products }: ProductsPageClientProps) {
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleAskAI = (product: Product) => {
        setSelectedProduct(product);
        setIsChatOpen(true);
    };

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                {products.length === 0 ? (
                    <div className="col-span-full text-center py-10 text-muted-foreground">
                        No products found matching your criteria.
                    </div>
                ) : (
                    products.map((product) => (
                        <div key={product.id} className="h-full">
                            <LoanCard product={product} onAskAI={handleAskAI} />
                        </div>
                    ))
                )}
            </div>

            <AIAdvisor
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                product={selectedProduct}
            />
        </>
    );
}
