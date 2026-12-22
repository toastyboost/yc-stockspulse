import type { Queries } from "../ydb/typescript/queries";

export type GraphqlContext = {
  getQueries: () => Promise<Queries>;
};
