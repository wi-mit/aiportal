export const PLAYGROUND_FUNCTION_EXAMPLE_IDS = [
  "get_weather",
  "get_stock_price",
] as const;

export type PlaygroundFunctionExampleId =
  (typeof PLAYGROUND_FUNCTION_EXAMPLE_IDS)[number];

export const PLAYGROUND_FUNCTION_EXAMPLES: Record<
  PlaygroundFunctionExampleId,
  string
> = {
  get_weather: JSON.stringify(
    {
      name: "get_weather",
      description: "Get the current weather for a location",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          location: {
            type: "string",
            description: "City and region, e.g. Dubai, UAE",
          },
        },
        additionalProperties: false,
        required: ["location"],
      },
    },
    null,
    2,
  ),
  get_stock_price: JSON.stringify(
    {
      name: "get_stock_price",
      description: "Get the current stock price",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          symbol: {
            type: "string",
            description: "The stock symbol",
          },
        },
        additionalProperties: false,
        required: ["symbol"],
      },
    },
    null,
    2,
  ),
};

export function parsePlaygroundFunctionName(definitionJson: string): string | null {
  try {
    const parsed = JSON.parse(definitionJson) as { name?: unknown };
    return typeof parsed.name === "string" && parsed.name.trim()
      ? parsed.name.trim()
      : null;
  } catch {
    return null;
  }
}