/** There is no server yet: lists start empty and nothing can be saved or sent. */
export const NOT_CONNECTED = "There is no server yet, so nothing was saved or sent.";
export const NONE = Object.freeze([]);
export const notConnected = async () => {
  throw new Error(NOT_CONNECTED);
};
