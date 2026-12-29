/**
 * Static mock data and configuration constants for Learning Management.
 * Zero backend, zero storage dependencies.
 */

export const BATCHES = [
  "2023–27",
  "2024–28",
  "2025–29",
  "2026–27"
];

export const DEPARTMENTS = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL"];

export const PROGRAM_CATEGORIES = [
  "SOFTWARE DEVELOPMENT",
  "CLOUD COMPUTING",
  "DATA & AI",
  "SECURITY",
  "ELECTRONICS",
  "CIVIL ENGINEERING"
];

export const PROGRAM_STATUSES = ["Active", "Draft", "Review due", "Archived"];

export const TOPIC_TYPES = ["Video", "Reading", "Quiz", "Lab"];

export const courses = [];

export const SAMPLE_LEARNERS = [];

export const INITIAL_PROGRAMS = [];

export const INITIAL_ENROLLMENTS = [];

export const INITIAL_LEARNING_STATS = {
  totalPrograms: 0,
  activePrograms: 0,
  totalEnrolledLearners: 0,
  completedPrograms: 0,
  inProgressPrograms: 0
};
