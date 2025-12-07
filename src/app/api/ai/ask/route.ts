import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { askAiSchema } from '@/lib/validations';
import OpenAI from 'openai';
import { z } from 'zod';

// Initialize OpenAI client
// Note: In a real app, ensure process.env.OPENAI_API_KEY is set.
// We can use a creative fallback or mock if the key is missing during purely frontend dev, 
// but requirements say "Do NOT expose API keys... use env vars".
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy_key', // Fallback to avoid crash on init if key missing
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { productId, message, history } = askAiSchema.parse(body);

        // 1. Fetch Product Data
        const productResult = await db.query(
            `SELECT * FROM products WHERE id = $1`,
            [productId]
        );

        if (productResult.rows.length === 0) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        const product = productResult.rows[0];

        // 2. Construct System Prompt
        const systemPrompt = `
You are a Loan Product Advisor for the following product:
Name: ${product.name}
Bank: ${product.bank}
Type: ${product.type}

Details:
- APR: ${product.rate_apr}%
- Processing Fee: ${product.processing_fee_pct}%
- Min Income: ₹${product.min_income}
- Min Credit Score: ${product.min_credit_score}
- Tenure: ${product.tenure_min_months} - ${product.tenure_max_months} months
- Prepayment: ${product.prepayment_allowed ? 'Allowed' : 'Not Allowed'}
- Disbursal: ${product.disbursal_speed}
- Documentation: ${product.docs_level}
- Summary: ${product.summary}

FAQs:
${JSON.stringify(product.faq, null, 2)}

Terms:
${JSON.stringify(product.terms, null, 2)}

INSTRUCTIONS:
- Answer the user's question ONLY using the above information.
- If the answer is not in the data, politely say you don't have that specific information but can help with other details about this product.
- Do NOT hallucinate policies or fees.
- Do NOT compare with other products unless you have data (you only have data for this one).
- Be professional, friendly, and concise.
- Format your response in Markdown if needed (bold, bullet points).
`;

        if (!process.env.OPENAI_API_KEY) {
            // Fallback if no key provided, to allow frontend testing without AI
            return NextResponse.json({
                response: "AI Assistant (Mock): I can see you're asking about " + product.name + ". Please configure OPENAI_API_KEY to get real AI responses."
            });
        }

        // 3. Call AI
        const apiMessages = [
            { role: 'system', content: systemPrompt },
            ...history.map((msg: any) => ({ role: msg.role as 'user' | 'assistant', content: msg.content })),
            { role: 'user', content: message }
        ] as any[];

        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo', // or gpt-4o-mini
            messages: apiMessages,
            temperature: 0.7,
        });

        const aiResponse = completion.choices[0].message.content;

        // Optional: Store chat message in DB (as per requirement "store chat messages against that")
        // We'll skip complex user session logic for now and just insert if we had a userId. 
        // Requirement says "Pretend user is already known". We'll mock userId.
        const dummyUserId = '550e8400-e29b-41d4-a716-446655440000'; // matching seed

        // Fire and forget insert (or await if strict)
        await db.query(
            `INSERT INTO ai_chat_messages (user_id, product_id, role, content) VALUES ($1, $2, $3, $4)`,
            [dummyUserId, productId, 'user', message]
        );
        await db.query(
            `INSERT INTO ai_chat_messages (user_id, product_id, role, content) VALUES ($1, $2, $3, $4)`,
            [dummyUserId, productId, 'assistant', aiResponse]
        );

        return NextResponse.json({ response: aiResponse });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: 'Invalid input', details: (error as any).errors }, { status: 400 });
        }
        console.error('AI API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
