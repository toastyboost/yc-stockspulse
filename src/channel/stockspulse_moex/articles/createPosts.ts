
import { mapBcsInstrument } from "#service/gql/source/bcs/map";
import { BCS_ARTICLES, BCS_FULL_ARTICLE, BCS_INSTRUMENTS_RESULT } from "#service/gql/source/bcs/types";
import { br } from "#utils/md";
import { to } from "#utils/text";

export const createPost = {
  sessionResults: {
    main: (
      type: "progress" | "results",
      article: BCS_FULL_ARTICLE,
      instruments: BCS_INSTRUMENTS_RESULT[]
    ) => {
      const msg = [];

      if (type === "results") {
        msg.push("🎢  #итоги_торгов");
        msg.push(br);
      }

      if (type === "progress") {
        msg.push("🎢  #ход_торгов");
        msg.push(br);
      }

      const tickers = [];

      const headlines = article.current.body.content;

      const more = headlines.findIndex(
        item => item.dataText?.text === "Узнайте больше:"
      );

      const paragraphs = headlines
        .slice(0, more)
        .map(text => text.dataText?.text || "")
        .filter(
          text => !["Лидеры:", "Аутсайдеры:"].some(w => text.includes(w))
        );

      for (const paragraph of paragraphs) {
        if (paragraph.includes("• ")) {
          msg.push(`${paragraph}`);
          msg.push(br);
        }
      }

      for (const instrument of instruments) {
        const { ticker, priceChangePCT } = mapBcsInstrument(instrument);

        tickers.push(
          `#${ticker.replace("USD_RUB", "USDRUB")} ${to.change({ value: priceChangePCT, withSign: true })}`
        );
      }

      msg.push(tickers.join(" • "));

      return msg.join("");
    },
  },
  news: (article: BCS_ARTICLES, instruments: BCS_INSTRUMENTS_RESULT[]) => {
    const { announce, title } = article.data[0];

    const msg = [];

    msg.push(`⚡️ ${announce || title}`);

    const tickers = [];

    for (const instrument of instruments) {
      const { ticker } = mapBcsInstrument(instrument);

      tickers.push(`#${ticker.replace("USD_RUB", "USDRUB")}`);
    }

    msg.push(` • ${tickers.join("  ")}`);

    return msg.join("");
  },
};
