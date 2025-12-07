"use client";

import { useEffect, useState, useRef } from "react";
import { Product } from "@/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Send, Bot, User, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner"; // Changed from useToast (shadcn legacy) to sonner as installed

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface AIAdvisorProps {
    isOpen: boolean;
    onClose: () => void;
    product: Product | null;
}

export function AIAdvisor({ isOpen, onClose, product }: AIAdvisorProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Reset chat when product changes
    useEffect(() => {
        if (isOpen && product) {
            setMessages([{
                role: "assistant",
                content: `Hi! I'm your advisor for **${product.name}**. What would you like to know about this loan?`
            }]);
            setError(null);
        }
    }, [isOpen, product]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !product) return;

        const userMsg = input.trim();
        setInput("");
        setError(null);

        const newHistory: Message[] = [...messages, { role: "user", content: userMsg }];
        setMessages(newHistory);
        setIsLoading(true);

        try {
            const response = await fetch("/api/ai/ask", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: product.id,
                    message: userMsg,
                    history: messages // role is typed as user/assistant only locally
                }),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Failed to get response");
            }

            const data = await response.json();
            setMessages(prev => [...prev, { role: "assistant", content: data.response }]);

        } catch (err: any) {
            console.error("Chat error:", err);
            setError("Something went wrong. Please try again.");
            toast.error("Failed to send message");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    if (!product) return null;

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-full sm:max-w-md flex flex-col p-0 h-full">
                <SheetHeader className="px-6 py-4 border-b">
                    <SheetTitle className="flex items-center gap-2">
                        <Bot className="w-5 h-5 text-primary" />
                        Loan Advisor
                    </SheetTitle>
                    <SheetDescription>
                        Asking about <span className="font-semibold text-foreground">{product.name}</span> by {product.bank}
                    </SheetDescription>
                    <div className="flex gap-2 flex-wrap mt-1">
                        <Badge variant="outline">{product.rate_apr}% APR</Badge>
                        <Badge variant="outline">₹{product.processing_fee_pct}% Fee</Badge>
                    </div>
                </SheetHeader>

                <ScrollArea className="flex-1 px-6 py-4 bg-muted/30">
                    <div className="flex flex-col gap-4">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-lg px-4 py-2 text-sm shadow-sm ${m.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-br-none'
                                    : 'bg-background border rounded-bl-none'
                                    }`}>
                                    {/* Simple Markdown rendering could be added here, currently just text */}
                                    <p className="whitespace-pre-wrap">{m.content}</p>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-background border px-4 py-2 rounded-lg rounded-bl-none shadow-sm flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">Thinking...</span>
                                </div>
                            </div>
                        )}
                        {error && (
                            <Alert variant="destructive" className="mt-2">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <div ref={scrollRef} />
                    </div>
                </ScrollArea>

                <SheetFooter className="p-4 border-t bg-background mt-auto sm:justify-start">
                    <div className="flex w-full gap-2 items-center">
                        <Input
                            placeholder="Ask about rates, tenure, fees..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={isLoading}
                            className="flex-1"
                        />
                        <Button size="icon" onClick={handleSend} disabled={isLoading || !input.trim()}>
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
