import { SendMessageParams, TelegramMedia } from "#service/telegram";

import { FunctionParams } from "#vite-env";

export interface CheckScheduleProps {
  posts: PostScheduled[];
}

export interface CheckManualProps extends Pick<FunctionParams, "id"> {
  posts: PostScheduled[];
}

export enum PostKind {
  POST,
  POLL,
}

export interface PostTime {
  hours?: number;
  minutes?: number;
  days?: number[];
  weekDays?: number[];
}

export interface PostScheduled extends Pick<SendMessageParams, 'buttons' | 'pin'> {
  id: string[];
  kind: PostKind;
  channels: string[];
  token: string;
  time: PostTime[];
  header?: () => string;
  body?: () => Promise<string> | string | string;
  media?: (name?: string) => Promise<TelegramMedia[]>;
  options?: string[];
  forward?: string[];
}

export interface Post
  extends Pick<
    PostScheduled,
    "buttons" | "channels" | "pin" | "kind" | "options" | "forward"
  > {
  token: string;
  text: string;
  id: string;
  media: TelegramMedia[];
}

export interface CheckReadyProps {
  time: PostTime[];
  now: Date;
}
