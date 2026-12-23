import { request } from "../../../../utils/request";
import {
  BSC_FUTURES_LIST_RESULT,
  BCS_INSTRUMENTS_RESULT,
  BSC_CALENDAR_DIVIDENDS_RESULT,
  BSC_CHART_RESULT,
  BCS_ARTICLES,
  BCS_ARTICLE,
  BCS_FULL_ARTICLE,
  BCS_EXPECTED_EVENTS_RESPONSE,
  BCS_DIVIDENDS_RESPONSE,
} from "./types";

export const bcs = {
  getInstruments: async (ids: string[] = []) => {
    try {
      const params = ids.join("&instruments=");
      const result = await request<BCS_INSTRUMENTS_RESULT[]>({
        url: `https://api.bcs.ru/udfdatafeed/v1/info?instruments=${params}`,
      });

      return result;
    } catch (e) {
      throw e;
    }
  },
  // getFutures: async () => {
  //   const result = await request<BSC_FUTURES_LIST_RESULT>({
  //     url: `https://api.bcs.ru/partner/quotations?portfolio_ids%5B0%5D=-15&sorting_order=desc&limit=1000`,
  //   });
  //   return result;
  // },
  // getCalendar: {
  //   dividends: async () => {
  //     const result = await request<{ data: BSC_CALENDAR_DIVIDENDS_RESULT[] }>({
  //       url: `https://api.bcs.ru/divcalendar/v1/dividends?actual=1&limit=50&order=2&sorting=0`,
  //     });

  //     return result.data;
  //   },
  // },
  // getChart: async (ticker: string, from: number, to: number) => {
  //   const result = await request<BSC_CHART_RESULT>({
  //     url: `https://api.bcs.ru/udfdatafeed/v1/history?symbol=${ticker}&classcode=TQBR&resolution=D&from=${from}&to=${to}`,
  //   });
  //   return result;
  // },
  // statistic: async () => {
  //   const result = await request({
  //     method: "GET",
  //     url: `https://bcs-express.ru/webapi/api/calendar/statistic?important=middle&country=7`,
  //   });
  //   return result;
  // },
  getArticles: async () => {
    const result = await request<BCS_ARTICLES>({
      method: "GET",
      url: `https://be.broker.ru/bcsexpress-partners-gateway/bcsexpress-article-aggregate/api/v2/articles?tagName=rossiyskiy-rynok&limit=1`,
    });
    return result;
  },
  getArticle: async (id: BCS_ARTICLE["id"]) => {
    const result = await request<BCS_FULL_ARTICLE>({
      method: "GET",
      url: `https://be.broker.ru/bcsexpress-partners-gateway/bcsexpress-article-aggregate/api/v1/articles/slide?articleid=${id}`,
    });
    return result;
  },
  getExpectedEvents: async (limit = 20) => {
    const url = new URL(
      "https://be.broker.ru/bcsexpress-partners-gateway/bcsexpress-expectedevents/api/v1/expectedevents",
    );
    url.searchParams.set("limit", String(limit));
    return request<BCS_EXPECTED_EVENTS_RESPONSE>({ url: url.toString() });
  },
  getDividends: async () => {
    const url = new URL(
      "https://be.broker.ru/bcsexpress-partners-gateway/express-divcalendar/api/v2/dividends",
    );
    url.search = new URLSearchParams({
      isActual: "true",
      limit: "50",
      order: "2",
      sorting: "0",
      isForeign: "false",
    }).toString();
    return request<BCS_DIVIDENDS_RESPONSE>({ url: url.toString() });
  },
};
