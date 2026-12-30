import { NextResponse } from "next/server";
import type { ApiErrorPayload } from "@/types/api";

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function jsonOk<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json(data, { status, headers });
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
  headers?: HeadersInit
) {
  const payload: ApiErrorPayload = {
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
  return NextResponse.json(payload, { status, headers });
}

export function handleRouteError(err: unknown) {
  if (err instanceof AppError) {
    return jsonError(err.status, err.code, err.message, err.details);
  }

  if (err instanceof SyntaxError) {
    return jsonError(400, "INVALID_JSON", "Format JSON tidak valid.");
  }

  console.error("[API Error]", err instanceof Error ? err.message : "Unknown error");
  return jsonError(
    500,
    "INTERNAL_SERVER_ERROR",
    "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
  );
}
