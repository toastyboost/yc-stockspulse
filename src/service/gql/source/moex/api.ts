
import { wait } from "#utils/async";
import { HttpError, request } from "#utils/request";
import type {
  MOEX_FUTURES_SECURITIES_RESPONSE,
  MOEX_FUTURES_SECURITY,
  MOEX_OPEN_OPTION_ROW,
  MOEX_OPEN_POSITION,
  MOEX_SHARES_RESPONSE,
} from "./types";

const moexApi = "https://www.moex.com/api/contract/OpenOptionService";
const moexIss = "https://iss.moex.com/iss";

const positionTitles = [
  "Кол-во контрактов, шт.",
  "Изменение к пред. торговому дню, шт.",
  "Изменение к пред. торговому дню, %",
  "Кол-во лиц, имеющих открытые позиции",
];

function parseMoexNumber(value: string): number {
  if (typeof value !== "string") throw new Error("Invalid MOEX numeric value");
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) throw new Error(`Invalid MOEX numeric value: ${value}`);
  return Number(normalized);
}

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

      const response = await request<MOEX_SHARES_RESPONSE[]>({ url: url.toString() });
      const securities = response.find(
        (item): item is Extract<MOEX_SHARES_RESPONSE, { securities: unknown }> => "securities" in item,
      );

      return securities?.securities.map(({ SECID }) => SECID) ?? [];
    },
  },
  futures: {
    securities: async (): Promise<MOEX_FUTURES_SECURITY[]> => {
      const url = new URL(`${moexIss}/engines/futures/markets/forts/securities.json`);
      url.searchParams.set("iss.only", "securities");
      const response = await request<MOEX_FUTURES_SECURITIES_RESPONSE>({ url: url.toString() });
      const table = response?.securities;
      if (!table || !Array.isArray(table.columns) || !Array.isArray(table.data) || !table.columns.includes("SECID")) {
        throw new Error("Unexpected MOEX FORTS securities response");
      }

      return table.data.map((row) => {
        const security = Object.fromEntries(table.columns.map((column, index) => [column, row[index]]));
        if (typeof security.SECID !== "string" || !security.SECID) {
          throw new Error("Invalid MOEX FORTS SECID");
        }
        return security as MOEX_FUTURES_SECURITY;
      });
    },
    tickers: async (): Promise<string[]> => {
      const securities = await moex.futures.securities();
      return securities.map(({ SECID }) => SECID);
    },
    openPostions: async ({ date, ticker }: { date: string; ticker: string }) => {
      const url = `${moexApi}/${encodeURIComponent(date)}/F/${encodeURIComponent(ticker)}/json`;

      let result: MOEX_OPEN_OPTION_ROW[];
      try {
        result = await request<MOEX_OPEN_OPTION_ROW[]>({ url });
      } catch (error) {
        if (error instanceof HttpError) throw error;
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(`MOEX open positions request failed for ${url}: ${detail}`, { cause: error });
      }

      if (!Array.isArray(result) || (result.length !== 0 && result.length !== positionTitles.length)) {
        throw new Error(`Unexpected MOEX open positions response for ${ticker} ${date}`);
      }

      return result.map((row, index): MOEX_OPEN_POSITION => ({
        tradedate: date,
        asset: ticker,
        title: positionTitles[index],
        long_fiz: parseMoexNumber(row.PhysicalLong),
        short_fiz: parseMoexNumber(row.PhysicalShort),
        long_jur: parseMoexNumber(row.JuridicalLong),
        short_jur: parseMoexNumber(row.JuridicalShort),
        total: parseMoexNumber(row.Summary),
        type: "F",
      }));
    },
  }
};
