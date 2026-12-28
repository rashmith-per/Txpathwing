import { staffSeedRecordsA } from "./data/staffSeedRecordsA.js";
import { staffSeedRecordsB } from "./data/staffSeedRecordsB.js";

export * from "./data/staffRoles.js";
export * from "./data/staffOptions.js";

export const initialStaffRecords = [...staffSeedRecordsA, ...staffSeedRecordsB];

export const INITIAL_STAFF_STATS = {
  totalStaff: 12,
  activeStaff: 10,
  inactiveStaff: 1,
  teachingStaff: 8,
  nonTeachingStaff: 4,
  onLeaveStaff: 1,
};
