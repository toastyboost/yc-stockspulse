
import { ydb } from "#service/ydb/utils";
import { moex } from "../service/gql/source/moex/api";

export const drop = {
  openInterestTable: async () => {
    const tickers = await moex.stocks.tickers();
    const directory = "stockspulse_moex/moex/futures/open_interest/history";
    await ydb.drop.tables(directory, tickers);
  },
};
