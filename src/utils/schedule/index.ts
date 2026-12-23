import { caclulateTime, time } from "../time";
import { isFulfilled } from "../async";
import {
  CheckScheduleProps,
  CheckReadyProps,
  PostScheduled,
  Post,
  CheckManualProps,
} from "./types";
import { br } from "../md";

import { telegram, TelegramMedia } from "#service/telegram";
import { env, channels as tgChannels } from "#utils/constants";

export const isReadyToTrigger = (props: CheckReadyProps): boolean => {
  const {
    //
    time,
    now,
  } = props;

  const current = caclulateTime(now);

  let isReady = false;

  for (const {
    hours = current.hours,
    minutes = current.minutes,
    days,
    weekDays,
  } of time) {
    const isTimeToRun =
      current.hours_plus_minutes_in_minutes === hours * 60 + minutes;

    const isCurrentReady = [];

    isCurrentReady.push(isTimeToRun);

    if (days) isCurrentReady.push(days.includes(current.day));
    if (weekDays) isCurrentReady.push(weekDays.includes(current.weekDay));

    const isAllReady = isCurrentReady.every(request => request === true);

    if (isAllReady) isReady = isAllReady;
  }

  return isReady;
};

export const compilePost = async (post: PostScheduled): Promise<Post> => {
  try {
    const {
      //
      kind,
      id,
      buttons,
      pin,
      channels,
      token,
      options,
      forward,
    } = post;

    const media: TelegramMedia[] = [];
    const msg: string[] = [];

    if (post.media) {
      const images = await post.media();
      media.push(...images);
    }

    if (post.header) {
      const text = post?.header();
      msg.push(text);
      msg.push(br);
    }

    if (post.body) {
      const text = await post.body();
      msg.push(text);
    }

    return {
      token,
      id: compileId(id),
      text: msg.join(""),
      buttons,
      channels,
      pin,
      media,
      kind,
      options,
      forward,
    };
  } catch (e) {
    throw e;
  }
};

export const compilePosts = async (posts: PostScheduled[]): Promise<Post[]> => {
  try {
    const initedEvents: Promise<Post>[] = [];

    if (posts.length) {
      for (const post of posts) {
        initedEvents.push(compilePost(post));
      }
    }

    const res = await Promise.allSettled(initedEvents);

    const successEvents = res.filter(isFulfilled).map(({ value }) => value);

    return successEvents;
  } catch (e) {
    throw e;
  }
};

export async function checkScheduledPosts(
  props: CheckScheduleProps
): Promise<Post[]> {
  try {
    const now = time.toMoscow();

    const { posts } = props;

    const scheduledPosts = posts.filter(({ time }) => {
      const isReady = isReadyToTrigger({ time, now });
      return isReady;
    });

    if (scheduledPosts.length) {
      const compiledPosts = await compilePosts(scheduledPosts);

      return compiledPosts;
    }

    return [];
  } catch (e) {
    throw e;
  }
}

export async function checkManualPosts({
  posts,
  id,
}: CheckManualProps): Promise<Post[]> {
  try {
    const manualPosts = posts.filter(post => {
      const postId = compileId(post.id);
      const now = time.toMoscow();

      if (id) return postId === id;

      const isReady = isReadyToTrigger({ time: post.time, now });

      return isReady;
    });

    if (manualPosts.length) {
      const compilePosts: Post[] = [];

      for (const manualPost of manualPosts) {
        const post = await compilePost(manualPost);
        compilePosts.push(post);
      }

      return compilePosts;
    }

    return [];
  } catch (e) {
    throw e;
  }
}

export const compileId = (tags: string[] = []) => tags.join("_");

export const sendPosts = async (posts: Post[], isDev: boolean) => {
  try {
    const readyPosts = posts.filter(post => Boolean(post.text));

    for (const post of readyPosts) {
      const {
        //
        id,
        text,
        buttons,
        pin,
        channels,
        media,
        token: postToken,
        options = [],
        forward = [],
      } = post;

      console.info(id);

      const token = isDev ? env.STOCKSPULSE_DEV_BOT_TOKEN : postToken;

      for (const channel of channels) {
        if (options.length) {
          await telegram.sendPoll({
            token,
            chatId: isDev ? tgChannels.logs : channel,
            options,
            question: text,
            pin,
          });

          return;
        }

        const sent = await telegram.sendMessage({
          token,
          chatId: isDev ? tgChannels.logs : channel,
          text,
          buttons,
          pin,
          media,
        });

        /** forward don't work in dev channel */

        for (const forwardChannel of forward) {
          const messageId = Array.isArray(sent)
            ? sent[0].message_id
            : sent.message_id;

          await telegram.forwardMessage({
            token,
            fromChatId: channel,
            toChatId: forwardChannel,
            messageId,
          });
        }
      }
    }
  } catch (e) {
    throw e;
  }
};
