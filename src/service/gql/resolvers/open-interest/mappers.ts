import type { GetOpenInterestByDateRow } from "../../../ydb/typescript/queries";

export function mapOpenInterest(row: GetOpenInterestByDateRow) {
  return {
    ticker: row.ticker,
    date: row.date,
    physicalFuturesLong: row.physical_futures_long,
    physicalFuturesShort: row.physical_futures_short,
    physicalHoldersLong: row.physical_holders_long,
    physicalHoldersShort: row.physical_holders_short,
    judicialFuturesLong: row.judicial_futures_long,
    judicialFuturesShort: row.judicial_futures_short,
    judicialHoldersLong: row.judicial_holders_long,
    judicialHoldersShort: row.judicial_holders_short,
  };
}

