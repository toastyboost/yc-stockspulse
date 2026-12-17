
import { wait } from "#utils/async";
import { request } from "#utils/request";
import type { MoexOpenPositionResponse, MoexSharesResponse } from "./types";

const moexApi = "https://web.moex.com/moex-web-iss-api/api/v1";
const moexIss = "https://iss.moex.com/iss";

export const moex = {
  stocks: {
    tickers: async () => {
      const url = new URL(
        `${moexIss}/engines/stock/markets/shares/boardgroups/57/securities.json`,
      );
      url.search = new URLSearchParams({
        "iss.meta": "off",
        "iss.json": "extended",
        "iss.only": "securities,marketdata",
        "securities.columns": "SECID,SHORTNAME",
        "marketdata.columns": "SECID,LAST",
        "security_collection": "3",
        sort_order: "desc",

      }).toString();

      const response = await request<MoexSharesResponse[]>({ url: url.toString() });
      const securities = response.find(
        (item): item is Extract<MoexSharesResponse, { securities: unknown }> => "securities" in item,
      );

      return securities?.securities.map(({ SECID }) => SECID) ?? [];
    },
  },
  futures: {
    openPostions: async ({ date, ticker }: { date: string; ticker: string }) => {
      const url = new URL(`${moexApi}/open-position/F/${encodeURIComponent(ticker)}`);
      url.searchParams.set("lang", "ru");
      url.searchParams.set("date", date);

      const result = await request<MoexOpenPositionResponse[]>({
        url: url.toString(),
      });

      await wait(600, true);

      return result;
    },
  }
};
