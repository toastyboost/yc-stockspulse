import { moex } from "../service/gql/source/moex/api";
import { run } from "../service/ydb/run";
import type { MoexOpenPosition } from "../service/gql/source/moex/types";

const database = "stockspulse_moex/moex/futures/open_interest/history";

function valueRow(rows: MoexOpenPosition[], title: string) {
  return rows.find((row) => row.title === title);
}

export const collect = {
  openInterestBy: async () => {
    const tickers = await moex.stocks.tickers();
    const sql = await run();

    for (const ticker of tickers) {
      const date = new Date();

      while (true) {
        const dateString = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const response = await moex.futures.openPostions({ date: dateString, ticker });
        const openPositions = response.find((item) => "openpositions" in item)?.openpositions;

        if (!openPositions?.length) {
          console.log(`${ticker} ${dateString}: открытых позиций нет, перехожу к следующему тикеру`);
          break;
        }

        const futures = valueRow(openPositions, "Кол-во контрактов, шт.");
        const holders = valueRow(openPositions, "Кол-во лиц, имеющих открытые позиции");

        if (!futures || !holders) {
          date.setDate(date.getDate() - 1);
          continue;
        }

        await sql`
          UPSERT INTO ${sql.identifier(`${database}/${ticker}`)} (
            date,
            physical_futures_long,
            physical_futures_short,
            physical_holders_long,
            physical_holders_short,
            judicial_futures_long,
            judicial_futures_short,
            judicial_holders_long,
            judicial_holders_short
          ) VALUES (
            ${dateString},
            ${futures.long_fiz},
            ${futures.short_fiz},
            ${holders.long_fiz},
            ${holders.short_fiz},
            ${futures.long_jur},
            ${futures.short_jur},
            ${holders.long_jur},
            ${holders.short_jur}
          )
        `;

        console.log(`${ticker} ${dateString}: записано в YDB`);
        date.setDate(date.getDate() - 1);
      }
    }
  },
};
