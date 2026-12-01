
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("آدرس API تنظیم نشده است.");
  }

  const requestBody = options.body;

  // تشخیص اینکه بدنه درخواست FormData است یا JSON
  const isFormData =
    typeof FormData !== "undefined" && requestBody instanceof FormData;

  const headers = new Headers(options.headers);

  // برای FormData نباید Content-Type را دستی تنظیم کنیم.
  // مرورگر خودش multipart/form-data و boundary را اضافه می‌کند.
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const body: BodyInit | undefined =
    requestBody === undefined
      ? undefined
      : isFormData
        ? (requestBody as FormData)
        : JSON.stringify(requestBody);

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: options.method ?? "GET",
    credentials: "include",
    headers,
    body,
    cache: "no-store",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(errorData?.message ?? `خطای API: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
