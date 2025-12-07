import { Client } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function main() {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
        console.error('❌ DATABASE_URL is not set in .env');
        process.exit(1);
    }

    console.log('Connecting to DB...');
    await client.connect();

    try {
        // ---------------------------------------------------------
        // 1. APPLY SCHEMA FIRST
        // ---------------------------------------------------------
        console.log('Applying schema from db/schema.sql...');
        const schemaPath = path.join(process.cwd(), 'db', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Split by semicolon to run statements individually if needed, 
        // but generic query usually handles multiple statements in pg.
        await client.query(schemaSql);
        console.log('✅ Schema applied successfully.');

        // ---------------------------------------------------------
        // 2. SEED DATA
        // ---------------------------------------------------------
        console.log('Seeding products...');

        // Clear existing data to prevent duplicates on re-runs
        await client.query('TRUNCATE TABLE products, users, ai_chat_messages CASCADE');

        const products = [
            {
                name: "Flexi Personal Loan",
                bank: "HDFC Bank",
                type: "personal",
                rate_apr: 10.5,
                min_income: 25000,
                min_credit_score: 750,
                tenure_min_months: 12,
                tenure_max_months: 60,
                processing_fee_pct: 1.5,
                prepayment_allowed: true,
                disbursal_speed: "24 hours",
                docs_level: "Minimal (KYC + Income Proof)",
                summary: "A versatile personal loan with quick disbursal for salaried professionals.",
                faq: JSON.stringify([
                    { q: "Can I prepay?", a: "Yes, after 12 months with no penalty." },
                    { q: "Is insurance mandatory?", a: "No, it is optional." }
                ]),
                terms: JSON.stringify({ late_fee: "2% per month", foreclosure_charges: "0% after 12 months" })
            },
            {
                name: "Dream Home Loan",
                bank: "SBI",
                type: "home",
                rate_apr: 8.4,
                min_income: 40000,
                min_credit_score: 700,
                tenure_min_months: 60,
                tenure_max_months: 360,
                processing_fee_pct: 0.35,
                prepayment_allowed: true,
                disbursal_speed: "7-10 days",
                docs_level: "High (Property papers required)",
                summary: "Low interest home loans for first-time buyers.",
                faq: JSON.stringify([
                    { q: "Is interest fixed?", a: "No, it is floating linked to repo rate." }
                ]),
                terms: JSON.stringify({ processing_fee_min: 2000, processing_fee_max: 10000 })
            },
            {
                name: "Quick Cash Credit Line",
                bank: "IDFC First",
                type: "credit_line",
                rate_apr: 13.9,
                min_income: 20000,
                min_credit_score: 720,
                tenure_min_months: 3,
                tenure_max_months: 36,
                processing_fee_pct: 2.0,
                prepayment_allowed: true,
                disbursal_speed: "Instant",
                docs_level: "Paperless (Netbanking needed)",
                summary: "Withdraw only what you need and pay interest only on utilized amount.",
                faq: JSON.stringify([
                    { q: "How do I withdraw?", a: "Via the mobile app instantly." }
                ]),
                terms: JSON.stringify({ annual_renewal_fee: 500 })
            },
            {
                name: "Education Plus",
                bank: "Axis Bank",
                type: "education",
                rate_apr: 9.75,
                min_income: 0,
                min_credit_score: 650,
                tenure_min_months: 24,
                tenure_max_months: 120,
                processing_fee_pct: 1.0,
                prepayment_allowed: true,
                disbursal_speed: "3-5 days",
                docs_level: "Medium (Admission letter required)",
                summary: "Fund your higher studies abroad or in India with flexible repayment holidays.",
                faq: JSON.stringify([
                    { q: "Is there a moratorium?", a: "Yes, course duration + 6 months." }
                ]),
                terms: JSON.stringify({ co_applicant: "Mandatory for non-working students" })
            },
            {
                name: "SuperBike Loan",
                bank: "Kotak Mahindra",
                type: "vehicle",
                rate_apr: 11.0,
                min_income: 30000,
                min_credit_score: 730,
                tenure_min_months: 12,
                tenure_max_months: 48,
                processing_fee_pct: 1.25,
                prepayment_allowed: false,
                disbursal_speed: "48 hours",
                docs_level: "Medium",
                summary: "Drive your dream superbike with up to 90% on-road funding.",
                faq: JSON.stringify([]),
                terms: JSON.stringify({ hypothecation: "Yes, until loan closure" })
            },
            {
                name: "Consolidate Pro",
                bank: "IndusInd Bank",
                type: "debt_consolidation",
                rate_apr: 12.5,
                min_income: 50000,
                min_credit_score: 700,
                tenure_min_months: 12,
                tenure_max_months: 60,
                processing_fee_pct: 1.0,
                prepayment_allowed: true,
                disbursal_speed: "72 hours",
                docs_level: "Medium",
                summary: "Merge all your high-interest credit card dues into one simplified EMI.",
                faq: JSON.stringify([
                    { q: "Will you pay my cards directly?", a: "Yes, we issue DDs to the banks." }
                ]),
                terms: JSON.stringify({})
            },
            {
                name: "Techie Personal Loan",
                bank: "ICICI Bank",
                type: "personal",
                rate_apr: 10.25,
                min_income: 60000,
                min_credit_score: 780,
                tenure_min_months: 12,
                tenure_max_months: 72,
                processing_fee_pct: 0.99,
                prepayment_allowed: true,
                disbursal_speed: "Instant (Pre-approved)",
                docs_level: "None (for existing customers)",
                summary: "Special rates for IT professionals with high credit scores.",
                faq: JSON.stringify([]),
                terms: JSON.stringify({ salary_account: "Must be with ICICI or top corporation" })
            },
            {
                name: "Renovation Top-Up",
                bank: "Bajaj Finserv",
                type: "home",
                rate_apr: 9.1,
                min_income: 35000,
                min_credit_score: 720,
                tenure_min_months: 12,
                tenure_max_months: 180,
                processing_fee_pct: 0.5,
                prepayment_allowed: true,
                disbursal_speed: "4 days",
                docs_level: "Medium (Estimate required)",
                summary: "Give your home a makeover without breaking the bank.",
                faq: JSON.stringify([]),
                terms: JSON.stringify({})
            },
            {
                name: "Nano Credit",
                bank: "KreditBee",
                type: "personal",
                rate_apr: 18.0,
                min_income: 10000,
                min_credit_score: 600,
                tenure_min_months: 3,
                tenure_max_months: 12,
                processing_fee_pct: 3.0,
                prepayment_allowed: true,
                disbursal_speed: "15 mins",
                docs_level: "Digital Only",
                summary: "Small ticket loans for immediate cash needs.",
                faq: JSON.stringify([]),
                terms: JSON.stringify({})
            },
            {
                name: "Prime Auto Loan",
                bank: "Bank of Baroda",
                type: "vehicle",
                rate_apr: 8.9,
                min_income: 40000,
                min_credit_score: 740,
                tenure_min_months: 36,
                tenure_max_months: 84,
                processing_fee_pct: 0.5,
                prepayment_allowed: true,
                disbursal_speed: "3-5 days",
                docs_level: "High",
                summary: "Lowest rates for new car purchases.",
                faq: JSON.stringify([]),
                terms: JSON.stringify({})
            }
        ];

        for (const p of products) {
            await client.query(`
        INSERT INTO products (
          name, bank, type, rate_apr, min_income, min_credit_score, 
          tenure_min_months, tenure_max_months, processing_fee_pct, 
          prepayment_allowed, disbursal_speed, docs_level, summary, faq, terms
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
        )
      `, [
                p.name, p.bank, p.type, p.rate_apr, p.min_income, p.min_credit_score,
                p.tenure_min_months, p.tenure_max_months, p.processing_fee_pct,
                p.prepayment_allowed, p.disbursal_speed, p.docs_level, p.summary,
                p.faq, p.terms
            ]);
        }

        console.log(`✅ Seeded ${products.length} products.`);

        // Seed a dummy user
        await client.query(`
      INSERT INTO users (id, email, display_name)
      VALUES ('550e8400-e29b-41d4-a716-446655440000', 'demo@user.com', 'Demo User')
      ON CONFLICT (email) DO NOTHING
    `);
        console.log('✅ Seeded user.');

    } catch (err) {
        console.error('Error seeding data:', err);
        // process.exit(1); // Optional: exit with error code if you want to be strict
    } finally {
        await client.end();
    }
}

main();
