import { add } from "date-fns";

import { bcs } from "#service/gql/source/bcs";
import { to } from "#utils/text";
import { paths } from "#utils/paths";
import { channels, env } from "#utils/constants";
import { mapBcsInstrument } from "#service/gql/source/bcs/map";
import { PostKind, PostScheduled } from "#utils/schedule/types";

import { createPost } from "./createPosts";

export const articles_posts: PostScheduled[] = [
  {
    // bcs_articles_session
    id: ["bcs", "articles", "session"],
    token: env.STOCKSPULSE_DEV_BOT_TOKEN,
    kind: PostKind.POST,
    channels: [channels.moex],
    time: [
      {
        weekDays: [1, 2, 3, 4, 5],
      },
    ],

    body: async function () {
      const result = await bcs.getArticles();
      const last = result.data[0];

      const { title, publishedDate, id } = last;

      const isNewPublish =
        publishedDate.slice(0, 16) ===
        add(new Date(), { minutes: -1 }).toISOString().slice(0, 16);

      if (isNewPublish) {
        const isSessionResults = ["Итоги торгов"].some(str =>
          title.includes(str)
        );

        const instruments = await bcs.getInstruments([
          "IMOEX2",
          "USD_RUB",
          "RGBI",
          "BRENT",
        ]);

        if (isSessionResults) {
          const article = await bcs.getArticle(id);

          const post = createPost.sessionResults.main(
            "results",
            article,
            instruments
          );

          return post;
        }

        const isSessionProgress = ["Ход торгов"].some(str =>
          title.includes(str)
        );

        if (isSessionProgress) {
          const article = await bcs.getArticle(id);

          const post = createPost.sessionResults.main(
            "progress",
            article,
            instruments
          );

          return post;
        }
      }

      return "";
    },
  },
  {
    // bcs_articles_single
    id: ["bcs", "articles", "single"],
    token: env.STOCKSPULSE_DEV_BOT_TOKEN,
    kind: PostKind.POST,
    channels: [channels.logs],
    time: [
      {
        weekDays: [1, 2, 3, 4, 5],
      },
    ],
    buttons: [],
    body: async function () {
      const result = await bcs.getArticles();
      const last = result.data[0];

      const { title, publishedDate } = last;

      const isNewPublish =
        publishedDate.slice(0, 16) ===
        add(new Date(), { minutes: -1 }).toISOString().slice(0, 16);

      if (isNewPublish) {
        const isSessionResults = ["Итоги торгов"].some(str =>
          title.includes(str)
        );

        const isSessionProgress = ["Ход торгов"].some(str =>
          title.includes(str)
        );

        const notWanted = ![
          "БКС",
          "Взгляд без изменений",
          "Сохраняем «Негативный» взгляд",
          "Понижаем взгляд",
          "Взгляд без изменения",
          "Взгляд улучшен",
          "Меняем взгляд",
        ].some(str => title.includes(str));

        console.log(title);

        if (!isSessionProgress && !isSessionResults && notWanted) {
          const secureCodes =
            last.instruments
              ?.map(({ secureCode }) => secureCode)
              .filter(code => !code.includes("RU")) || [];

          const instruments = await bcs.getInstruments(secureCodes);

          const post = createPost.news(result, instruments);

          for (const instrument of instruments) {
            const { ticker, priceChangePCT } = mapBcsInstrument(instrument);

            this.buttons?.push({
              text: `${to.direction({ value: priceChangePCT, type: "emoji" })} ${ticker} ${to.change({ value: priceChangePCT, withSign: true })}`,
              url: paths.tbank.stocks(ticker),
            });
          }

          return post;
        }
      }

      return "";
    },
  },
];
