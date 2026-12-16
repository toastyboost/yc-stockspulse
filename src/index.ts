import type { Handler } from "@yandex-cloud/function-types";

export const lambda = async (
  event: Parameters<Handler.Http>[0],
  context: Parameters<Handler.Http>[1],
) => {
  return {
    statusCode: 200,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      message: "Hello from Yandex Cloud Functions",
      environment: process.env.ENV ?? "development",
      requestId: context.requestId,
      method: event.httpMethod,
    }),
  };
};
