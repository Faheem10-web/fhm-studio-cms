/**
 * Formats a number into Indian Rupee (INR) currency presentation
 * E.g., formatPrice(249) -> "₹249"
 * E.g., formatPrice(249.5) -> "₹249.50"
 */
export function formatPrice(amount: number): string {
  if (Number.isInteger(amount)) {
    return `₹${amount}`;
  }
  return `₹${amount.toFixed(2)}`;
}
