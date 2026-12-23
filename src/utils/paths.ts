const root = `https://tinkoff.ru`;

export const paths = {
  tbank: {
    etfs: (ticker: string) => `${root}/invest/etfs/${ticker}/`,
    futures: (ticker: string) => `${root}/invest/futures/${ticker}/`,
    stocks: (ticker: string) => `${root}/invest/stocks/${ticker}/`,
    bonds: (ticker: string) => `${root}/invest/bonds/${ticker}/`,
    pulse: {
      user: (author: string) => `${root}/invest/social/profile/${author}`,
      post: (author: string, postId: string) =>
        `${paths.tbank.pulse.user(author)}/${postId}`,
    },
  },
};
