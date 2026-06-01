import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { imageBase64, mediaType, description } = body as {
      imageBase64?: string;
      mediaType?: string;
      description?: string;
    };

    const textPrompt = `You are a nutrition expert. Analyze the food and estimate its macronutrients.

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "protein": <number in grams>,
  "fat": <number in grams>,
  "carbs": <number in grams>,
  "calories": <number in kcal>,
  "foodDescription": "<brief food description in Japanese>"
}

${description ? `Food description: ${description}` : "Analyze the food in the image."}
Be as accurate as possible based on typical portion sizes.`;

    const content: Anthropic.MessageParam["content"] = [];

    if (imageBase64 && mediaType) {
      const validMediaTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ] as const;
      type ValidMediaType = (typeof validMediaTypes)[number];
      const mt: ValidMediaType = validMediaTypes.includes(
        mediaType as ValidMediaType
      )
        ? (mediaType as ValidMediaType)
        : "image/jpeg";

      content.push({
        type: "image",
        source: { type: "base64", media_type: mt, data: imageBase64 },
      });
    }

    content.push({ type: "text", text: textPrompt });

    const message = await anthropic.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 512,
      messages: [{ role: "user", content }],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json({ error: "Failed to parse response" }, { status: 500 });
    }

    const macros = JSON.parse(jsonMatch[0]);
    return Response.json(macros);
  } catch (err) {
    console.error("Analyze error:", err);
    return Response.json({ error: "Analysis failed" }, { status: 500 });
  }
}
