export const isFulfilled = <T>(
  p: PromiseSettledResult<T>
): p is PromiseFulfilledResult<T> => p.status === "fulfilled";

export const isRejected = <T>(
  p: PromiseSettledResult<T>
): p is PromiseRejectedResult => p.status === "rejected";

export const wait = (ms: number, random: boolean = false) => {
  if (random) {
    const random = Math.floor(Math.random() * ms);
    return new Promise(resolve => setTimeout(resolve, random));
  }
  return new Promise(resolve => setTimeout(resolve, ms));
};