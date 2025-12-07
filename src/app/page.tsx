import { db } from "@/lib/db";
import { DashboardClient } from "./dashboard-client";
import { Product } from "@/types";

// Revalidate every 60 seconds (optional, for demo)
export const revalidate = 0; // Dynamic for now

async function getTopProducts() {
  // Simple logic for "Top 5":
  // In real app, this would be based on user profile.
  // For now, we pick 5 with lowest APR or specific matching logic.
  // Let's mix: lowest APR + 'personal' or 'home' types.

  const query = `
    SELECT * FROM products 
    ORDER BY 
       CASE WHEN type = 'personal' THEN 1 ELSE 2 END, 
       rate_apr ASC 
    LIMIT 5
  `;

  try {
    const res = await db.query(query);
    return res.rows as Product[];
  } catch (err) {
    console.error("Failed to fetch products:", err);
    return [];
  }
}

export default async function DashboardPage() {
  const topProducts = await getTopProducts();

  return <DashboardClient topProducts={topProducts} />;
}
