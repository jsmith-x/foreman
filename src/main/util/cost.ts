export function estimateCost(tokensIn: number, tokensOut: number, ratePerMillion = 1) {
  return ((tokensIn + tokensOut) / 1_000_000) * ratePerMillion;
}
