import { request } from "#utils/request";
import type {
  FINANCEMARKER_CALENDAR_RESPONSE,
  FINANCEMARKER_DIVIDENDS_RESPONSE,
  FINANCEMARKER_DISCLOSURES_RESPONSE,
  FINANCEMARKER_EVENTS_RESPONSE,
  FINANCEMARKER_INSIDERS_RESPONSE,
  FINANCEMARKER_MARKET,
} from "./types";

const apiUrl = "https://financemarker.ru/api/events";
const disclosureUrl = "https://financemarker.ru/api/disclosure";
const calendarUrl = "https://financemarker.ru/api/calendar";
const dividendsUrl = "https://financemarker.ru/api/dividends";
const insidersUrl = "https://financemarker.ru/api/insiders";
const requestOptions = { timeoutMs: 3_000, attempts: 1 } as const;

export const financemarker = {
  events: async (market: FINANCEMARKER_MARKET): Promise<FINANCEMARKER_EVENTS_RESPONSE> => {
    const url = new URL(apiUrl);
    url.search = new URLSearchParams({ scope: "company", market }).toString();
    return request<FINANCEMARKER_EVENTS_RESPONSE>({ url: url.toString(), ...requestOptions });
  },
  disclosures: async (market: FINANCEMARKER_MARKET = "RUS"): Promise<FINANCEMARKER_DISCLOSURES_RESPONSE> => {
    const url = new URL(disclosureUrl);
    url.search = new URLSearchParams({ market, limit: "30", offset: "0" }).toString();
    return request<FINANCEMARKER_DISCLOSURES_RESPONSE>({ url: url.toString(), ...requestOptions });
  },
  calendar: async (market: FINANCEMARKER_MARKET = "RUS"): Promise<FINANCEMARKER_CALENDAR_RESPONSE> => {
    const url = new URL(calendarUrl);
    url.search = new URLSearchParams({ market, limit: "30", offset: "0" }).toString();
    return request<FINANCEMARKER_CALENDAR_RESPONSE>({ url: url.toString(), ...requestOptions });
  },
  dividends: async (
    lastBuyDate: string,
    market: FINANCEMARKER_MARKET = "RUS",
  ): Promise<FINANCEMARKER_DIVIDENDS_RESPONSE> => {
    const url = new URL(dividendsUrl);
    url.search = new URLSearchParams({
      market,
      sort_by: "last_buy_date",
      sort_order: "ASC",
      limit: "30",
      offset: "0",
      last_buy_date: `${lastBuyDate},`,
    }).toString();
    return request<FINANCEMARKER_DIVIDENDS_RESPONSE>({
      url: url.toString(),
      ...requestOptions,
      headers: {
        accept: "application/json, text/plain, */*",
        "accept-language": "en-GB,en-US;q=0.9,en;q=0.8,ru;q=0.7",
        "ref-id": "",
        "ui-language": "ru",
        utm: "",
        referer: "https://financemarker.ru/dividends/?market=RUS",
      },
    });
  },
  insiders: async (market: FINANCEMARKER_MARKET = "RUS"): Promise<FINANCEMARKER_INSIDERS_RESPONSE> => {
    const url = new URL(insidersUrl);
    url.search = new URLSearchParams({ market, limit: "30", offset: "0" }).toString();
    return request<FINANCEMARKER_INSIDERS_RESPONSE>({ url: url.toString(), ...requestOptions });
  },
};
