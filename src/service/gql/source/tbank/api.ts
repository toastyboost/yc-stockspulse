import { request } from "#utils/request";
import type { TBANK_CALENDAR_REQUEST, TBANK_CALENDAR_RESPONSE } from "./types";

const apiUrl = "https://api-invest-gw.tinkoff.ru/fireg-advisory/invest-calendar/v2/event/info";

export const tbank = {
  investCalendar: {
    events: async ({
      startDate,
      endDate,
      mySecuritiesFlag = false,
      qualFlag = true,
      limit = 200,
      offset = 0,
    }: TBANK_CALENDAR_REQUEST): Promise<TBANK_CALENDAR_RESPONSE> => {
      const url = new URL(apiUrl);
      url.search = new URLSearchParams({
        startDate,
        endDate,
        mySecuritiesFlag: String(mySecuritiesFlag),
        qualFlag: String(qualFlag),
        limit: String(limit),
        offset: String(offset),
      }).toString();

      return request<TBANK_CALENDAR_RESPONSE>({ url: url.toString() });
    },
  },
};
