export type MoexOpenPosition = {
  tradedate: string;
  asset: string;
  title: string;
  long_fiz: number;
  short_fiz: number;
  long_jur: number;
  short_jur: number;
  total: number;
  type: string;
};

export type MoexOpenPositionResponse =
  | { charsetinfo: { name: string } }
  | { openpositions: MoexOpenPosition[] };

export type MoexShare = {
  SECID: string;
  SHORTNAME: string;
};

export type MoexShareMarketData = {
  SECID: string;
  BOARDID: string;
  LASTTOPREVPRICE: number | null;
  LAST: number | null;
};

export type MoexSharesResponse =
  | { charsetinfo: { name: string } }
  | { securities: MoexShare[]; marketdata: MoexShareMarketData[] };
