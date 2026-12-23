import { moex } from "../service/gql/source/moex/api";
import { run } from "../service/ydb/run";
import { Queries } from "../service/ydb/typescript/queries";
import type { MOEX_OPEN_POSITION } from "../service/gql/source/moex/types";
import { HttpError } from "../utils/request";

const MAX_EMPTY_DAYS = 7;

export class UnknownTickerError extends Error {
  constructor(ticker: string) {
    super(`Тикер ${ticker} не найден среди фьючерсов MOEX`);
    this.name = "UnknownTickerError";
  }
}

function valueRow(rows: MOEX_OPEN_POSITION[], title: string) {
  return rows.find((row) => row.title === title);
}

function todayInMoscow(): Date {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(new Date());
  return new Date(`${today}T00:00:00Z`);
}

async function collectAsset(queries: Queries, ticker: string): Promise<void> {
  const rows = await queries.getOpenInterestDatesByTicker(ticker);
  const existingDates = new Set(rows.map(({ date }) => date));
  const earliestDate = rows.reduce<string | null>(
    (earliest, { date }) => earliest === null || date < earliest ? date : earliest,
    null,
  );
  const startDate = todayInMoscow();
  console.log(`${ticker}: проверка истории до ${earliestDate ?? "первой доступной даты"}`);
  let emptyDays = 0;
  let written = 0;

  try {
    for (const date = startDate; ; date.setUTCDate(date.getUTCDate() - 1)) {
      const dateString = date.toISOString().slice(0, 10);
      if (existingDates.has(dateString)) {
        emptyDays = 0;
        continue;
      }

      const openPositions = await moex.futures.openPostions({ date: dateString, ticker });

      if (!openPositions.length) {
        // Check every gap through the earliest stored date, even across long breaks.
        if (earliestDate && dateString >= earliestDate) continue;
        emptyDays++;
        console.log(`${ticker} ${dateString}: открытых позиций нет (${emptyDays}/${MAX_EMPTY_DAYS})`);
        if (emptyDays >= MAX_EMPTY_DAYS) return;
        continue;
      }

      emptyDays = 0;
      const futures = valueRow(openPositions, "Кол-во контрактов, шт.");
      const holders = valueRow(openPositions, "Кол-во лиц, имеющих открытые позиции");
      if (!futures || !holders) {
        throw new Error(`MOEX returned incomplete open positions for ${ticker} ${dateString}`);
      }

      await queries.upsertOpenInterest({
        ticker,
        date: dateString,
        physicalFuturesLong: futures.long_fiz,
        physicalFuturesShort: futures.short_fiz,
        physicalHoldersLong: holders.long_fiz,
        physicalHoldersShort: holders.short_fiz,
        judicialFuturesLong: futures.long_jur,
        judicialFuturesShort: futures.short_jur,
        judicialHoldersLong: holders.long_jur,
        judicialHoldersShort: holders.short_jur,
      });

      existingDates.add(dateString);
      written++;
    }
  } finally {
    console.log(`${ticker}: записано в YDB ${written} записей`);
  }
}

export const collect = {
  openInterestBy: async (startTicker?: string) => {
    const securities = await moex.futures.securities();
    const tickers = [...new Set(securities
      .map(({ ASSETCODE }) => ASSETCODE)
      .filter((code): code is string => Boolean(code)))];

    const requestedTicker = startTicker?.trim().toUpperCase();
    const startIndex = requestedTicker
      ? tickers.findIndex((ticker) => ticker.toUpperCase() === requestedTicker)
      : 0;
    if (startIndex < 0) throw new UnknownTickerError(startTicker!);

    const remainingTickers = tickers.slice(startIndex);
    console.log(`Всего тикеров к обработке ${remainingTickers.length}`);
    const queries = new Queries(await run());

    for (const [index, ticker] of remainingTickers.entries()) {
      console.log(`Обрабатывается тикер ${ticker} (${startIndex + index + 1}/${tickers.length})`);
      try {
        await collectAsset(queries, ticker);
      } catch (error) {
        if (error instanceof HttpError && error.status === 504) {
          console.warn(`${ticker}: MOEX вернул HTTP 504 после повторов, перехожу к следующему тикеру`);
          continue;
        }
        throw error;
      }
    }
  },
};
