import { db } from "@/lib/db";
import { Product } from "@/types";
import { LoanCard } from "@/components/ui/loan-card";
import { ProductFilters } from "@/components/product-filters";
import { DashboardClient } from "../dashboard-client"; // Reuse client logic for sheet handling?
// Actually DashboardClient is specific to dashboard layout. 
// We should make a generic "ProductGridClient" or similar.
// Or just inline the client logic for sheet here too. Can separate into "ProductsPageClient".

import { ProductsPageClient } from "./client";

// Revalidate on every request since we have search params
export const dynamic = 'force-dynamic';

async function getProducts(searchParams: { [key: string]: string | string[] | undefined }) {
    const search = typeof searchParams.search === 'string' ? searchParams.search : undefined;
    const maxApr = typeof searchParams.maxApr === 'string' ? Number(searchParams.maxApr) : undefined;
    const minIncome = typeof searchParams.minIncome === 'string' ? Number(searchParams.minIncome) : undefined;
    const minCreditScore = typeof searchParams.minCreditScore === 'string' ? Number(searchParams.minCreditScore) : undefined;

    let query = `SELECT * FROM products WHERE 1=1`;
    const params: any[] = [];
    let paramIndex = 1;

    if (search) {
        query += ` AND (LOWER(bank) LIKE $${paramIndex} OR LOWER(name) LIKE $${paramIndex})`;
        params.push(`%${search.toLowerCase()}%`);
        paramIndex++;
    }

    if (minIncome !== undefined) {
        query += ` AND min_income <= $${paramIndex}`;
        params.push(minIncome);
        paramIndex++;
    }

    if (minCreditScore !== undefined) {
        query += ` AND min_credit_score <= $${paramIndex}`;
        params.push(minCreditScore);
        paramIndex++;
    }

    if (maxApr !== undefined) {
        query += ` AND rate_apr <= $${paramIndex}`;
        params.push(maxApr);
        paramIndex++;
    }

    query += ` ORDER BY rate_apr ASC`;

    try {
        const res = await db.query(query, params);
        return res.rows as Product[];
    } catch (err) {
        console.error("Error fetching products:", err);
        return [];
    }
}

export default async function ProductsPage(props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const searchParams = await props.searchParams;
    const products = await getProducts(searchParams);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-8">All Loan Products</h1>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1">
                    <ProductFilters />
                </div>
                <div className="lg:col-span-3">
                    <ProductsPageClient products={products} />
                </div>
            </div>
        </div>
    );
}
