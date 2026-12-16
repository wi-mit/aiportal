import type { AiModel, ModelApiInterface } from "../mock/types";

export type ApiCodeLanguage = "curl" | "javascript" | "python";

const ENDPOINTS: Record<ModelApiInterface, string> = {
  "chat-completions": "https://api.example.com/v1/chat/completions",
  images: "https://api.example.com/v1/images/generations",
  embeddings: "https://api.example.com/v1/embeddings",
  vision: "https://api.example.com/v1/vision/completions",
};

export function getApiEndpoint(model: AiModel): string {
  return ENDPOINTS[model.apiInterface];
}

export function buildApiCodeExample(
  model: AiModel,
  language: ApiCodeLanguage,
): string {
  const endpoint = getApiEndpoint(model);
  const key = "YOUR_API_KEY";

  if (model.apiInterface === "chat-completions") {
    if (language === "curl") {
      return `curl -X POST '${endpoint}' \\
  -H 'Authorization: Bearer ${key}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "model": "${model.id}",
    "messages": [
      { "role": "user", "content": "Hello from the customer portal demo." }
    ],
    "temperature": 0.7,
    "max_tokens": 512
  }'`;
    }
    if (language === "javascript") {
      return `const response = await fetch("${endpoint}", {
  method: "POST",
  headers: {
    Authorization: "Bearer ${key}",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "${model.id}",
    messages: [{ role: "user", content: "Hello from the customer portal demo." }],
    temperature: 0.7,
    max_tokens: 512,
  }),
});

const data = await response.json();
console.log(data);`;
    }
    return `import requests

response = requests.post(
    "${endpoint}",
    headers={
        "Authorization": "Bearer ${key}",
        "Content-Type": "application/json",
    },
    json={
        "model": "${model.id}",
        "messages": [
            {"role": "user", "content": "Hello from the customer portal demo."}
        ],
        "temperature": 0.7,
        "max_tokens": 512,
    },
    timeout=60,
)
response.raise_for_status()
print(response.json())`;
  }

  if (model.apiInterface === "images") {
    if (language === "curl") {
      return `curl -X POST '${endpoint}' \\
  -H 'Authorization: Bearer ${key}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "model": "${model.id}",
    "prompt": "Cloud dashboard wireframe, minimal style",
    "size": "512x512",
    "n": 1
  }'`;
    }
    if (language === "javascript") {
      return `const response = await fetch("${endpoint}", {
  method: "POST",
  headers: {
    Authorization: "Bearer ${key}",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "${model.id}",
    prompt: "Cloud dashboard wireframe, minimal style",
    size: "512x512",
    n: 1,
  }),
});`;
    }
    return `import requests

requests.post(
    "${endpoint}",
    headers={"Authorization": f"Bearer ${key}"},
    json={
        "model": "${model.id}",
        "prompt": "Cloud dashboard wireframe, minimal style",
        "size": "512x512",
        "n": 1,
    },
)`;
  }

  if (model.apiInterface === "embeddings") {
    if (language === "curl") {
      return `curl -X POST '${endpoint}' \\
  -H 'Authorization: Bearer ${key}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "model": "${model.id}",
    "input": "Sample text for vector search demo"
  }'`;
    }
    if (language === "javascript") {
      return `const response = await fetch("${endpoint}", {
  method: "POST",
  headers: {
    Authorization: "Bearer ${key}",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "${model.id}",
    input: "Sample text for vector search demo",
  }),
});`;
    }
    return `import requests

requests.post(
    "${endpoint}",
    headers={"Authorization": f"Bearer ${key}"},
    json={"model": "${model.id}", "input": "Sample text for vector search demo"},
)`;
  }

  // vision
  if (language === "curl") {
    return `curl -X POST '${endpoint}' \\
  -H 'Authorization: Bearer ${key}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "model": "${model.id}",
    "messages": [
      {
        "role": "user",
        "content": [
          { "type": "text", "text": "Describe this image." },
          { "type": "image_url", "image_url": { "url": "data:image/png;base64,..." } }
        ]
      }
    ]
  }'`;
  }
  if (language === "javascript") {
    return `const response = await fetch("${endpoint}", {
  method: "POST",
  headers: {
    Authorization: "Bearer ${key}",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "${model.id}",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: "Describe this image." },
          { type: "image_url", image_url: { url: "data:image/png;base64,..." } },
        ],
      },
    ],
  }),
});`;
  }
  return `import requests

requests.post(
    "${endpoint}",
    headers={"Authorization": f"Bearer ${key}"},
    json={
        "model": "${model.id}",
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Describe this image."},
                    {
                        "type": "image_url",
                        "image_url": {"url": "data:image/png;base64,..."},
                    },
                ],
            }
        ],
    },
)`;
}

export const EXAMPLE_CHAT_RESPONSE = `{
  "id": "chatcmpl-demo",
  "object": "chat.completion",
  "model": "qwen3-8-flash-next",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Example response body for documentation preview."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 24,
    "completion_tokens": 18,
    "total_tokens": 42
  }
}`;
