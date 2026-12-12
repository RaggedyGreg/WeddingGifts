export function isSerializationConflict(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2034";
}

export async function retrySerializableTransaction<T>(
  run: () => Promise<T>,
  maxAttempts = 3,
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (!isSerializationConflict(error) || attempt >= maxAttempts) throw error;
    }
  }
}

export function calculateAvailableQuantity(
  initialQuantity: number,
  reservedQuantity: number,
  purchasedQuantity: number,
) {
  return Math.max(0, initialQuantity - reservedQuantity - purchasedQuantity);
}
