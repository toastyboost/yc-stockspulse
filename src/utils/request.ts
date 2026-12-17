import fetch from "node-fetch";
import FormData from "form-data";

import { wait } from "./async";

type RequestProps = {
  method?: "POST" | "GET";
  url: string;
  body?: object;
  delay?: number;
  type?: "formData";
  headers?: object;
};

const agents = [
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.103 Safari/537.36",
  "Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:47.0) Gecko/20100101 Firefox/47.0",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.106 Safari/537.36 OPR/38.0.2220.41",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Edg/91.0.864.59",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 13_5_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (compatible; MSIE 9.0; Windows Phone OS 7.5; Trident/5.0; IEMobile/9.0)",
];

export const request = async <T extends unknown>({
  url,
  body,
  method = "GET",
  delay = 0,
  type,
  headers: s = {},
}: RequestProps) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "user-agent": agents[Math.floor(Math.random() * agents.length)],
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    cookie: "",
    ...s,
  };

  // BCS

  if (url.includes("partner") || url.includes("udfdatafeed")) {
    headers["partner-token"] = "A5264D52-1510-4E42-8E90-E729FF405646";
  }

  let payload: string | FormData = JSON.stringify(body);

  // MQL

  if (body && url.includes("mql5.com") && type === "formData") {
    headers["x-requested-with"] = "XMLHttpRequest";
    headers["Content-Type"] = "application/x-www-form-urlencoded";

    payload = new URLSearchParams(body as any).toString();
  }

  // tw

  if (url.includes("tradingview.com")) {
    headers.cookie = "sessionid=87zzdfuta0vugnel5bdyes109svp2xha";
  }

  try {
    if (delay) await wait(delay);

    const response = await fetch(url, {
      headers,
      method,
      ...(body && { body: payload }),
    });

    const contentType = response.headers.get("content-type");

    if (contentType) {
      const result = await response.json();
      return result as T;
    } else {
      if (response.status === 429) {
        await wait(1000);
      }
      throw response.statusText;
    }
  } catch (e) {
    throw new Error(`${e}`);
  }
};