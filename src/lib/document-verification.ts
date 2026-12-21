export function matchesSha256(expected: string | null | undefined, actual: string | null | undefined): boolean {
  return Boolean(
    expected && actual &&
    /^[a-f0-9]{64}$/i.test(expected) &&
    /^[a-f0-9]{64}$/i.test(actual) &&
    expected.toLowerCase() === actual.toLowerCase()
  );
}
