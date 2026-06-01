import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages, macros } = body as {
      messages: Anthropic.MessageParam[];
      macros?: {
        protein: number;
        fat: number;
        carbs: number;
        calories: number;
        foodDescription?: string;
      };
    };

    const systemPrompt = `あなたはAI栄養コーチです。ユーザーの食事や栄養について親切かつ専門的にアドバイスします。
回答は簡潔で実践的にしてください。日本語で回答してください。

${
  macros
    ? `現在の食事の栄養情報:
- 食品: ${macros.foodDescription || "不明"}
- タンパク質: ${macros.protein}g
- 脂質: ${macros.fat}g
- 炭水化物: ${macros.carbs}g
- カロリー: ${macros.calories}kcal

この栄養情報を参考にしてアドバイスしてください。`
    : "まだ食事の分析データがありません。写真や説明文で食事を記録してみてください。"
}`;

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const response = await anthropic.messages.create({
            model: "claude-haiku-4-5-20251001",
            max_tokens: 1024,
            system: systemPrompt,
            messages,
            stream: true,
          });

          for await (const event of response) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (err) {
    console.error("Chat error:", err);
    return Response.json({ error: "Chat failed" }, { status: 500 });
  }
}
