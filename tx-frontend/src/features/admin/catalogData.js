/** Courses and events. There is nowhere to keep them yet. */
import { NONE, notConnected } from "../../shared/offline.js";

const resource = () => ({
  list: async () => NONE,
  create: notConnected,
  update: notConnected,
  remove: notConnected,
});

export const coursesApi = resource();
export const eventsApi = resource();
