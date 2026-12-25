import OpenAI from "openai";

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { message } = JSON.parse((await req.text()) || "{}");

    if (!message || typeof message !== "string") {
      return Response.json({ error: "Message is required" }, { status: 400 });
    }

    // Netlify AI Gateway supplies the key and base URL at runtime.
    const openai = new OpenAI();

    const response = await openai.responses.create({
      model: "gpt-6-luna",
      input: message
    });

    const reply = (response.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    return Response.json({ reply });

  } catch (error) {
    console.error("Chat request failed:", error);

    if (error instanceof OpenAI.APIError && error.status) {
      return Response.json(
        { error: error.error?.message || "AI request failed" },
        { status: error.status }
      );
    }

    return Response.json({ error: "Server error" }, { status: 500 });
  }
};
