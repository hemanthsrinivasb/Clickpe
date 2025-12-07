import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { productFilterSchema } from '@/lib/validations';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const filters = productFilterSchema.parse(Object.fromEntries(searchParams));

        let query = `
      SELECT * FROM products 
      WHERE 1=1
    `;
        const params: any[] = [];
        let paramIndex = 1;

        if (filters.search) {
            query += ` AND (LOWER(bank) LIKE $${paramIndex} OR LOWER(name) LIKE $${paramIndex})`;
            params.push(`%${filters.search.toLowerCase()}%`);
            paramIndex++;
        }

        if (filters.minIncome !== undefined) {
            query += ` AND min_income <= $${paramIndex}`;
            params.push(filters.minIncome);
            paramIndex++;
        }

        if (filters.minCreditScore !== undefined) {
            query += ` AND min_credit_score <= $${paramIndex}`;
            params.push(filters.minCreditScore);
            paramIndex++;
        }

        if (filters.maxApr !== undefined) {
            query += ` AND rate_apr <= $${paramIndex}`;
            params.push(filters.maxApr);
            paramIndex++;
        }

        query += ` ORDER BY rate_apr ASC`; // Default sorting

        const result = await db.query(query, params);

        return NextResponse.json(result.rows);
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
