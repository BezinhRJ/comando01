/** Brazilian mobile: DDD (2 digits) + 9 digits starting with 9. */
export function phoneDigits(v: string) { return v.replace(/\D/g, "").replace(/^55(?=\d{11}$)/, ""); }
export function isValidPhone(v: string) { return /^[1-9]{2}9\d{8}$/.test(phoneDigits(v)); }
export function maskPhone(v: string) {
  const d = phoneDigits(v).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
