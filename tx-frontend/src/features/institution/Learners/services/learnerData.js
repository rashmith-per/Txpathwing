/** Learner records. There is nowhere to keep them yet. */
import { NONE, notConnected } from "../../../../shared/offline.js";

const NO_PAGES = { learners: NONE, pagination: { totalPages: 1, total: 0 } };

export const learnerApi = {
  getLearners: async () => NO_PAGES,
  getStatistics: async () => ({ total: 0, activeThisTerm: 0, placementReady: 0, needSupport: 0 }),
  createLearner: notConnected,
  updateLearner: notConnected,
  deleteLearner: notConnected,
  importCsv: notConnected,
};
