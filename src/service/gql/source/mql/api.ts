import { request } from "#utils/request";
import type { MQL_EVENT, MQL_EVENTS_PROPS } from "./types";

export const mql = {
  getEvents: async ({ lang = "ru", start, end }: MQL_EVENTS_PROPS): Promise<MQL_EVENT[]> => {
    const body = {
      date_mode: 0,
      from: `${start}T00:00:00`,
      to: `${end}T00:00:00`,
      importance: 13,
      currencies: 3,
    };

    return request<MQL_EVENT[]>({
      url: `https://www.mql5.com/${lang}/economic-calendar/content`,
      method: "POST",
      body,
      type: "formData",
    });
  },
};
