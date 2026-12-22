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

export type MoexOpenOptionRow = {
  Date: string;
  JuridicalLong: string;
  JuridicalShort: string;
  PhysicalLong: string;
  PhysicalShort: string;
  Summary: string;
};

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

export type MoexFuturesSecurity = {
  SECID: string;
  BOARDID: string | null;
  SHORTNAME: string | null;
  SECNAME: string | null;
  PREVSETTLEPRICE: number | null;
  DECIMALS: number | null;
  MINSTEP: number | null;
  LASTTRADEDATE: string | null;
  LASTDELDATE: string | null;
  SECTYPE: string | null;
  LATNAME: string | null;
  ASSETCODE: string | null;
  PREVOPENPOSITION: number | null;
  LOTVOLUME: number | null;
  INITIALMARGIN: number | null;
  HIGHLIMIT: number | null;
  LOWLIMIT: number | null;
  STEPPRICE: number | null;
  LASTSETTLEPRICE: number | null;
  PREVPRICE: number | null;
  IMTIME: string | null;
  BUYSELLFEE: number | null;
  SCALPERFEE: number | null;
  NEGOTIATEDFEE: number | null;
  EXERCISEFEE: number | null;
  SETTLEPRICE_CLR: number | null;
  FRSTTRADE: string | null;
  NEW_INSTRUMENT: number | null;
};

export type MoexFuturesSecuritiesResponse = {
  securities: {
    metadata: Record<string, { type: string; bytes?: number; max_size?: number }>;
    columns: (keyof MoexFuturesSecurity)[];
    data: (string | number | null)[][];
  };
};
