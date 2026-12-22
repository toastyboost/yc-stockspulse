import { GraphQLError } from "graphql";

export function dateParam(value: string): string {
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new GraphQLError("Дата должна иметь формат YYYY-MM-DD");
  }
  return value;
}

export function tickerParam(value: string): string {
  const ticker = value.trim().toUpperCase();
  if (!ticker) throw new GraphQLError("Укажите ticker");
  return ticker;
}
