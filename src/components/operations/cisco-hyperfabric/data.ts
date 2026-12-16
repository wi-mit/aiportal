export type Controller = {
  id: string;
  name: string;
  gateway: string;
  commonTenant: string;
  fabrics: number;
  status: "pending";
};

// Placeholder project list; the real list will come from the backend.
export const PROJECT_OPTIONS = [
  { value: "platform-core", label: "Platform Core" },
  { value: "dev-hub", label: "Dev Hub" },
  { value: "sku-studio", label: "SKU Studio" },
];

export const DEFAULT_BASE_URL = "http://hyperfabric-controller.example.com:8080";
export const DEFAULT_CONSOLE_URL = "https://ops.aiportal.defitech.net";

export const DEFAULT_SERVER_PORT_JSON = `[
  {
    "modelPattern": "UCSC-B*",
    "portMapping": []
  }
]`;

export const DEFAULT_INVENTORY_JSON = `[
  {
    "racks": [
      {
        "model": "UCSC-X8B-M6-0-0",
        "serverReservations": []
      }
    ]
  }
]`;

export { isValidHttpUrl } from "@/lib/http-url";

export function isJsonArray(value: string) {
  try {
    return Array.isArray(JSON.parse(value));
  } catch {
    return false;
  }
}
