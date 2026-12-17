import { moex } from "#service/gql/source/moex/api";
import { drop } from "#service/ydb/utils";

import { collect } from "#tasks/collect";
import { create } from "#tasks/create";
import type { Handler } from "@yandex-cloud/function-types";

export const lambda = async (
  event: Parameters<Handler.Http>[0],
  context: Parameters<Handler.Http>[1],
) => {

  await create.openInterestTable()

  return {
    statusCode: 200,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({}),
  };
};
