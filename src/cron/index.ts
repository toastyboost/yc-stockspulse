import { stockspulse_moex_posts } from "#channel/stockspulse_moex";
import { checkManualPosts, checkScheduledPosts, compileId, sendPosts } from "#utils/schedule";
import { FunctionParams } from "#vite-env";
import type { Handler } from "@yandex-cloud/function-types";

export const cronPostingHandler: Handler.Http = async (e) => {

  try {
    const params = e.queryStringParameters as Partial<FunctionParams>;

    const rawParams = e.queryStringParameters ?? {};
    const isDev = rawParams.isDev === "true";

    const posts = [
      //
      ...stockspulse_moex_posts,
    ];

    /** manual send */

    if (params?.id) {
      const manualPosts = await checkManualPosts({
        posts,
        id: params.id,
      });

      if (manualPosts.length) {
        await sendPosts(manualPosts, isDev);
      }
    }

    /** scheduled send */

    const scheduledPosts = await checkScheduledPosts({ posts });

    if (scheduledPosts.length) {
      await sendPosts(scheduledPosts, isDev);
    }

    const body = {
      posts: posts.map(item => {
        return {
          id: compileId(item.id),
          time: item.time,
        };
      }),
    };

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    };
  } catch (e) {
    const error = e instanceof Error
      ? { name: e.name, message: e.message, stack: e.stack }
      : { message: String(e) };

    console.error("cronPostingHandler failed", error);

    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        error,
      }),
    };
  }
};
