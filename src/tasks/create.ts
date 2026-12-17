import { moex } from "#service/gql/source/moex/api";
import { createTable } from "#service/ydb/utils";
import { wait } from "#utils/async";

const openInterestSchema = {
  date: { type: "String", notNull: true, primaryKey: true },
  physical_futures_long: { type: "Float", notNull: true },
  physical_futures_short: { type: "Float", notNull: true },
  physical_holders_long: { type: "Float", notNull: true },
  physical_holders_short: { type: "Float", notNull: true },
  judicial_futures_long: { type: "Float", notNull: true },
  judicial_futures_short: { type: "Float", notNull: true },
  judicial_holders_long: { type: "Float", notNull: true },
  judicial_holders_short: { type: "Float", notNull: true },
} as const;

export const create = {
  openInterestTable: async () => {
    const tickers = await moex.stocks.tickers();
    const directory = "stockspulse_moex/moex/futures/open_interest/history";
    console.log(tickers.length)
    for (const ticker of tickers) {
      console.log(ticker, 'ticker')
      await createTable(directory, ticker, openInterestSchema);
      await wait(1200)
    }
  },
};
