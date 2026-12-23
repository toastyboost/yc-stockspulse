export type TickerArgs = { ticker: string };
export type OpenInterestArgs = TickerArgs & { date: string };
export type OpenInterestHistoryArgs = TickerArgs & { from: string; to: string };
export type ArticlesArgs = { source: ["bcs"] }
