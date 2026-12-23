// Shared API client for the PixelMart backend.
// - Sends the Better Auth session cookie (credentials: "include").
// - Normalizes backend error responses into ApiError.
// - Never trusts client-side financial data: all amounts come from the server.

import { apiBaseUrl } from "@/lib/site";

/** Error raised for non-2xx API responses. */
export class ApiError extends Error {
  status: number;
  code: string;
  errors: Array<{ path?: string; message: string }> | null;

  constructor(
    message: string,
    options: { status?: number; code?: string; errors?: Array<{ path?: string; message: string }> | null } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.code = options.code ?? "";
    this.errors = options.errors ?? null;
  }

  /** True when the session is missing or expired. */
  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Perform an authenticated JSON request against the PixelMart API.
 * @throws {ApiError} for network failures and non-2xx responses
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: options.method ?? "GET",
      credentials: "include",
      headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("Could not reach the PixelMart API. Check your connection and try again.", {
      code: "ERR_NETWORK",
    });
  }

  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const body = payload as { error?: string; message?: string; code?: string; errors?: Array<{ path?: string; message: string }> } | null;
    throw new ApiError(body?.error || body?.message || `Request failed (${response.status})`, {
      status: response.status,
      code: body?.code ?? "",
      errors: body?.errors ?? null,
    });
  }

  return payload as T;
}

// ============================================================
// Backend response types (mirrors the actual server responses)
// ============================================================

export interface CartItem {
  productId: string;
  productTitle: string;
  productThumbnail: string;
  currentPrice: number; // BDT poisha
  seller: string;
  quantity: number;
  lineSubtotal: number; // BDT poisha
}

export interface CartData {
  items: CartItem[];
  count: number;
  totalValue: number;
}

export interface OrderSummary {
  id: string;
  subtotal: number;
  platformCommission: number;
  total: number;
  paymentStatus: "pending" | "completed" | "failed" | "refunded";
  orderStatus: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemSnapshot {
  productId: string;
  productTitle: string;
  seller: string;
  quantity: number;
  priceSnap: number;
  lineSubtotal: number;
}

export interface OrderDetail extends OrderSummary {
  buyer: string;
  items: OrderItemSnapshot[];
  sellerAllocations: Array<{
    sellerId: string;
    sellerSubtotal: number;
    allocatedCommission: number;
    sellerNetEarning: number;
  }>;
}

export interface PaymentInitiation {
  paymentId: string;
  tranId: string;
  gatewayPageURL: string;
}

/** Storage key for the order currently being paid (reference only, never trusted). */
export const PENDING_ORDER_STORAGE_KEY = "pixelmart_pending_order_id";

/**
 * Validate a hosted checkout URL.
 * Only HTTPS URLs on the official SSLCOMMERZ gateway domain are accepted.
 * @returns the normalized URL, or null when invalid
 */
export function getSafeGatewayUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.trim() === "") {
    return null;
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") {
    return null;
  }
  const host = url.hostname.toLowerCase();
  // Exact domain or a subdomain of the official SSLCOMMERZ domain.
  // Lookalikes such as "evil-sslcommerz.com" do not match ("." required).
  if (host !== "sslcommerz.com" && !host.endsWith(".sslcommerz.com")) {
    return null;
  }
  return url.toString();
}

/**
 * Upload a seller image through the authorized private flow:
 * 1. request a presigned upload URL from the API (server picks the key),
 * 2. PUT the file directly to private S3,
 * 3. return the validated object key plus a local preview URL.
 *
 * Only the returned key is ever submitted with a product - never a URL.
 */
export async function uploadSellerImage(
  file: File,
  purpose: "thumbnail" | "preview"
): Promise<{ key: string; previewUrl: string; name: string }> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const payload = await apiRequest<{
    data: { upload: { uploadUrl: string; objectKey: string; headers: Record<string, string> } };
  }>("/api/seller/products/image-upload-url", {
    method: "POST",
    body: { fileName: file.name, fileType: extension, fileSize: file.size, purpose },
  });

  const upload = payload.data.upload;
  const putResponse = await fetch(upload.uploadUrl, {
    method: "PUT",
    headers: upload.headers,
    body: file,
  });
  if (!putResponse.ok) {
    throw new ApiError(`Image upload failed (${putResponse.status}). Storage may not be configured.`, {
      status: putResponse.status,
    });
  }

  return { key: upload.objectKey, previewUrl: URL.createObjectURL(file), name: file.name };
}

/**
 * Format an integer BDT poisha amount for display without floating point.
 * 125050 -> "BDT 1250.50"
 */
export function formatBdt(poisha: number): string {
  if (!Number.isSafeInteger(poisha) || poisha < 0) {
    return "BDT —";
  }
  const taka = Math.floor(poisha / 100);
  const paisa = poisha % 100;
  return `BDT ${taka}.${String(paisa).padStart(2, "0")}`;
}

/**
 * Parse a BDT taka input string ("1250.50") into integer poisha (125050)
 * using string arithmetic only. Returns null for invalid input.
 */
export function parseBdtToPoisha(value: string): number | null {
  const text = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null;
  }
  const [takaPart, decimalPart = ""] = text.split(".");
  const taka = Number(takaPart);
  const paisa = Number(decimalPart.padEnd(2, "0") || "0");
  if (!Number.isSafeInteger(taka) || !Number.isSafeInteger(paisa)) {
    return null;
  }
  const poisha = taka * 100 + paisa;
  return Number.isSafeInteger(poisha) ? poisha : null;
}
