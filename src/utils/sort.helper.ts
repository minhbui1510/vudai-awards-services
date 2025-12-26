export function shuffleArray<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // Vì array là T[], nên việc đổi chỗ này là an toàn (type-safe)
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
