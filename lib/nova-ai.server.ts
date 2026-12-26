import {
  AuthenticationError,
  ConfigurationError,
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";

import { apiError } from "@/lib/api-route";

export type ChatTurn = { role: "user" | "assistant"; content: string };

function toApiError(error: unknown): never {
  if (error instanceof GatewayError) {
    console.error("NOVA AI call failed", error.code, error.httpStatus, error.ids);
    if (error instanceof ConfigurationError || error instanceof AuthenticationError) {
      throw apiError(503, "NOVA's AI is not set up yet. Ask the app owner to finish the AI setup.");
    }
    if (error instanceof PaymentRequiredError) {
      throw apiError(402, "NOVA's AI credits have run out. Add credits, then try again.");
    }
    if (error instanceof RateLimitError) {
      throw apiError(429, "NOVA is busy right now. Try again in a moment.");
    }
    if (error.remote?.code === "content_filter") {
      throw apiError(422, "NOVA could not answer that. Try asking in a different way.");
    }
    throw apiError(502, "NOVA could not answer just now. Try again.");
  }
  throw error;
}

/** Runs one reply to its end and returns the text. Stream on the server so long replies never hit a buffered timeout. */
export async function novaText(instructions: string, input: ChatTurn[]): Promise<string> {
  try {
    const events = await streamResponse({ model: "openai/gpt-6-astra", instructions, input });
    let text = "";
    let completed = false;
    for await (const event of events) {
      if (event.type === "response.output_text.delta") text += event.delta;
      if (event.type === "response.completed") completed = true;
    }
    if (!completed || !text.trim()) throw apiError(502, "NOVA could not finish her answer. Try again.");
    return text;
  } catch (error) {
    return toApiError(error);
  }
}

/** A reply that must match a strict JSON schema; returns the parsed value for the caller to validate. */
export async function novaJson(
  instructions: string,
  prompt: string,
  name: string,
  schema: Record<string, unknown>,
): Promise<unknown> {
  try {
    const events = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: [{ role: "user", content: prompt }],
      text: { format: { type: "json_schema", name, schema, strict: true } },
    });
    let text = "";
    let completed = false;
    for await (const event of events) {
      if (event.type === "response.output_text.delta") text += event.delta;
      if (event.type === "response.completed") completed = true;
    }
    if (!completed) throw apiError(502, "NOVA could not finish. Try again.");
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) throw apiError(502, "NOVA could not finish. Try again.");
    return toApiError(error);
  }
}
