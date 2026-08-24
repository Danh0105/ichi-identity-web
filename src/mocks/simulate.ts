import type { PaginatedData, PaginationParams } from "@/types/api";

/**
 * Development-only mock data lives under `src/mocks/` and is only reached
 * when NEXT_PUBLIC_USE_MOCK_API=true - see src/config/env.ts. Never mixed
 * into production service code paths.
 */
export function simulateLatency<T>(data: T, ms = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export function paginate<T>(items: T[], params: PaginationParams = {}): PaginatedData<T> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const start = (page - 1) * limit;
  const pageItems = items.slice(start, start + limit);

  return {
    items: pageItems,
    page,
    limit,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / limit)),
  };
}

let idCounter = 1000;
export function nextMockId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}
