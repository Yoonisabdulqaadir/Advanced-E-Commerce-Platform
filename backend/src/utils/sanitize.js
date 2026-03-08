export function sanitizeText(input = "") {
  if (typeof input !== "string") return input;
  return input
    .replace(/<[^>]*>?/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}
