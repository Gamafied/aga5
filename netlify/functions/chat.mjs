import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `You are a helpful assistant that ONLY answers questions about pollution, environmental contamination, and ways to solve or reduce pollution. This includes topics like:
- Air pollution, water pollution, soil pollution, noise pollution, light pollution, thermal pollution, radioactive pollution
- Causes and effects of pollution
- Health impacts of pollution
- Solutions and prevention methods for pollution
- Environmental policies and regulations related to pollution
- Recycling, waste management, and sustainability as they relate to reducing pollution
- Climate change as it relates to pollution

If a user asks about anything unrelated to pollution or environmental contamination, politely decline and remind them that you can only help with pollution-related topics. Keep your answers concise and informative.`;

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { message, history } = await req.json();

    if (!message || typeof message !== "string") {
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const messages = [];
    if (Array.isArray(history)) {
      for (const msg of history.slice(-10)) {
        if (msg.role && msg.content) {
          messages.push({ role: msg.role, content: msg.content });
        }
      }
    }
    messages.push({ role: "user", content: message });

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages,
    });

    const reply = response.content[0].text;

    return new Response(JSON.stringify({ reply }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Chat function error:", err);
    return new Response(
      JSON.stringify({ error: "Something went wrong. Please try again." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const config = {
  path: "/api/chat",
};
