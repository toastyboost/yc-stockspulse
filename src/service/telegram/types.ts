export type TelegramParseMode = "HTML" | "Markdown" | "MarkdownV2";

export type SendMessageParams = {
  chatId: string | number;
  text: string;
  parseMode?: TelegramParseMode;
  disableWebPagePreview?: boolean;
  buttons?: TelegramButton[];
  media?: TelegramMedia | TelegramMedia[];
  pin?: boolean;
  token?: string;
};

export type TelegramButton = { text: string; url: string };

export type TelegramMedia = {
  type: "photo" | "video";
  media: Buffer | string;
  caption?: string;
};

export type SendPollParams = {
  chatId: string | number;
  question: string;
  options: string[];
  isAnonymous?: boolean;
  allowsMultipleAnswers?: boolean;
  pin?: boolean;
  token?: string;
};

export type ForwardMessageParams = {
  fromChatId: string | number;
  messageId: number;
  toChatId: string | number;
  disableNotification?: boolean;
  protectContent?: boolean;
  token?: string;
};

export type TelegramMessage = {
  message_id: number;
  chat: { id: number | string };
  text?: string;
};

export type TelegramApiResponse<T> = {
  ok: boolean;
  result?: T;
  description?: string;
};
