import { env } from "#utils/constants";
import { request } from "#utils/request";
import type {
  SendMessageParams,
  SendPollParams,
  ForwardMessageParams,
  TelegramApiResponse,
  TelegramMedia,
  TelegramMessage,
} from "./types";

const apiUrl = (token: string, method: string) => `https://api.telegram.org/bot${token}/${method}`;

const inlineKeyboard = (buttons: NonNullable<SendMessageParams["buttons"]>) => ({
  inline_keyboard: [buttons.map(({ text, url }) => ({ text, url }))],
});

const sendMedia = async (
  token: string,
  chatId: string | number,
  media: TelegramMedia,
  caption: string,
  parseMode?: SendMessageParams["parseMode"],
  replyMarkup?: ReturnType<typeof inlineKeyboard>,
): Promise<TelegramMessage> => {
  const method = media.type === "photo" ? "sendPhoto" : "sendVideo";
  const field = media.type;
  const payload = new FormData();
  payload.append("chat_id", String(chatId));
  payload.append("caption", media.caption ?? caption);
  if (parseMode) payload.append("parse_mode", parseMode);
  if (replyMarkup) payload.append("reply_markup", JSON.stringify(replyMarkup));

  if (Buffer.isBuffer(media.media)) {
    const filename = media.type === "photo" ? "photo.jpg" : "video.mp4";
    const blob = new Blob([Uint8Array.from(media.media)], {
      type: media.type === "photo" ? "image/jpeg" : "video/mp4",
    });
    payload.append(field, blob, filename);
  } else {
    payload.append(field, media.media);
  }

  const rawResponse = await fetch(apiUrl(token, method), { method: "POST", body: payload });
  const response = (await rawResponse.json()) as TelegramApiResponse<TelegramMessage>;
  if (!response.ok || !response.result) {
    throw new Error(`Telegram ${method} failed: ${response.description ?? "unknown API error"}`);
  }
  return response.result;
};

const pinMessage = async (token: string, chatId: string | number, messageId: number) => {
  const response = await request<TelegramApiResponse<boolean>>({
    url: apiUrl(token, "pinChatMessage"),
    method: "POST",
    body: { chat_id: chatId, message_id: messageId },
  });
  if (!response.ok) {
    throw new Error(`Telegram pinChatMessage failed: ${response.description ?? "unknown API error"}`);
  }
};

/** Отправляет текстовое сообщение через Telegram Bot API. */
export const telegram = {
  sendMessage: async ({
    chatId,
    text,
    parseMode,
    disableWebPagePreview,
    buttons,
    media,
    pin = false,
    token = env.STOCKSPULSE_BOT_TOKEN,
  }: SendMessageParams): Promise<TelegramMessage> => {
    if (!token) throw new Error("Telegram bot token is not configured");
    if (!text.trim() && !media) throw new Error("Telegram message text cannot be empty");

    let message: TelegramMessage;
    const items = media ? (Array.isArray(media) ? media : [media]) : [];
    if (items.length) {
      for (let index = 0; index < items.length; index++) {
        message = await sendMedia(
          token,
          chatId,
          items[index],
          index === 0 ? text : "",
          parseMode,
          index === items.length - 1 && buttons?.length ? inlineKeyboard(buttons) : undefined,
        );
        if (pin) await pinMessage(token, chatId, message.message_id);
      }
      return message!;
    }

    const response = await request<TelegramApiResponse<TelegramMessage>>({
      url: apiUrl(token, "sendMessage"),
      method: "POST",
      body: {
        chat_id: chatId,
        text,
        ...(parseMode && { parse_mode: parseMode }),
        ...(buttons?.length && { reply_markup: inlineKeyboard(buttons) }),
        ...(disableWebPagePreview !== undefined && {
          link_preview_options: { is_disabled: disableWebPagePreview },
        }),
      },
    });

    if (!response.ok || !response.result) {
      throw new Error(`Telegram sendMessage failed: ${response.description ?? "unknown API error"}`);
    }

    if (pin) await pinMessage(token, chatId, response.result.message_id);
    return response.result;
  },

  sendPoll: async ({
    chatId,
    question,
    options,
    isAnonymous = true,
    allowsMultipleAnswers = false,
    pin = false,
    token = env.STOCKSPULSE_BOT_TOKEN,
  }: SendPollParams): Promise<TelegramMessage> => {
    if (!token) throw new Error("Telegram bot token is not configured");
    if (options.length < 2 || options.length > 12) {
      throw new Error("Telegram poll must have between 2 and 12 options");
    }

    const response = await request<TelegramApiResponse<TelegramMessage>>({
      url: apiUrl(token, "sendPoll"),
      method: "POST",
      body: {
        chat_id: chatId,
        question,
        options,
        is_anonymous: isAnonymous,
        allows_multiple_answers: allowsMultipleAnswers,
      },
    });
    if (!response.ok || !response.result) {
      throw new Error(`Telegram sendPoll failed: ${response.description ?? "unknown API error"}`);
    }
    if (pin) await pinMessage(token, chatId, response.result.message_id);
    return response.result;
  },

  /** Пересылает сообщение из одного чата Telegram в другой. */
  forwardMessage: async ({
    fromChatId,
    messageId,
    toChatId,
    disableNotification = false,
    protectContent = false,
    token = env.STOCKSPULSE_BOT_TOKEN,
  }: ForwardMessageParams): Promise<TelegramMessage> => {
    if (!token) throw new Error("Telegram bot token is not configured");

    const response = await request<TelegramApiResponse<TelegramMessage>>({
      url: apiUrl(token, "forwardMessage"),
      method: "POST",
      body: {
        chat_id: toChatId,
        from_chat_id: fromChatId,
        message_id: messageId,
        disable_notification: disableNotification,
        protect_content: protectContent,
      },
    });
    if (!response.ok || !response.result) {
      throw new Error(`Telegram forwardMessage failed: ${response.description ?? "unknown API error"}`);
    }
    return response.result;
  },
};

export type {
  SendMessageParams,
  SendPollParams,
  ForwardMessageParams,
  TelegramButton,
  TelegramMedia,
  TelegramMessage,
  TelegramParseMode,
} from "./types";
