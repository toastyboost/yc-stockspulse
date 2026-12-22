import { graphql as executeGraphql, GraphQLError } from "graphql";
import { renderPlaygroundPage } from "graphql-playground-html";
import { query } from "@ydbjs/query";
import type { Driver } from "@ydbjs/core";
import type { Handler } from "@yandex-cloud/function-types";
import { connectDriver } from "../ydb/run";
import { Queries } from "../ydb/typescript/queries";
import { schema } from "./schema";

type GraphqlRequest = {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
};

const headers = {
  "content-type": "application/graphql-response+json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, authorization",
};

const playground = renderPlaygroundPage({
  endpoint: "?",
  version: "1.7.42",
  cdnUrl: "https://cdn.jsdelivr.net/npm/@apollographql",
  title: "Stockspulse GraphQL",
}).replace(
  "GraphQLPlayground.init(root, JSON.parse(configText));",
  "const config = JSON.parse(configText); config.endpoint = window.location.origin + window.location.pathname; GraphQLPlayground.init(root, config);",
);

function response(statusCode: number, body: unknown) {
  return { statusCode, headers, body: JSON.stringify(body) };
}

function parseRequest(event: Parameters<Handler.Http>[0]): GraphqlRequest {
  let input: unknown;
  if (event.httpMethod === "GET") {
    const params = event.queryStringParameters ?? {};
    input = {
      query: params.query,
      variables: params.variables ? JSON.parse(params.variables) : undefined,
      operationName: params.operationName,
    };
  } else {
    const body = event.isBase64Encoded
      ? Buffer.from(event.body ?? "", "base64").toString("utf8")
      : event.body ?? "";
    input = JSON.parse(body);
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid request");
  const { query: source, variables, operationName } = input as Record<string, unknown>;
  if (typeof source !== "string" || !source.trim()) throw new Error("GraphQL query is required");
  if (variables !== undefined && variables !== null && (typeof variables !== "object" || Array.isArray(variables))) {
    throw new Error("GraphQL variables must be an object");
  }
  if (operationName !== undefined && operationName !== null && typeof operationName !== "string") {
    throw new Error("GraphQL operationName must be a string");
  }
  return {
    query: source,
    variables: variables as Record<string, unknown> | undefined,
    operationName: operationName as string | undefined,
  };
}

export async function graphqlHandler(event: Parameters<Handler.Http>[0]) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };
  if (event.httpMethod !== "GET" && event.httpMethod !== "POST") {
    return response(405, { errors: [{ message: "Use GET or POST" }] });
  }
  if (event.httpMethod === "GET" && Object.keys(event.queryStringParameters ?? {}).length === 0) {
    return {
      statusCode: 200,
      headers: { ...headers, "content-type": "text/html; charset=utf-8" },
      body: playground,
    };
  }

  let request: GraphqlRequest;
  try {
    request = parseRequest(event);
  } catch (error) {
    return response(400, { errors: [{ message: error instanceof SyntaxError ? "Invalid JSON" : (error as Error).message }] });
  }

  let driver: Driver | undefined;
  let sql: ReturnType<typeof query> | undefined;
  let queries: Promise<Queries> | undefined;
  const getQueries = () => queries ??= (async () => {
    driver = await connectDriver();
    sql = query(driver);
    return new Queries(sql);
  })();

  try {
    const result = await executeGraphql({
      schema,
      source: request.query,
      contextValue: { getQueries },
      variableValues: request.variables,
      operationName: request.operationName,
    });
    const errors = result.errors?.map((error) => {
      if (error.originalError && !(error.originalError instanceof GraphQLError)) {
        console.error("GraphQL resolver failed", error.originalError);
        return { message: "Internal server error", path: error.path };
      }
      return error.toJSON();
    });
    return response(result.data === undefined && errors ? 400 : 200, { ...result, ...(errors && { errors }) });
  } finally {
    try {
      await sql?.[Symbol.asyncDispose]();
    } finally {
      driver?.close();
    }
  }
}
