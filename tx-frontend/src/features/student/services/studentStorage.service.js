// Kept per account. (New names, so records seeded by earlier versions are ignored.)
const account = () => localStorage.getItem("userEmail") || "";

export const STORAGE_KEYS = {
  get ENROLLED_COURSES() {
    return `tx_enrollments:${account()}`;
  },
  get TOPIC_PROGRESS() {
    return `tx_topic_progress:${account()}`;
  },
};

export function getAllTopicProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TOPIC_PROGRESS) || "{}");
  } catch {
    return {};
  }
}

export function saveAllTopicProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEYS.TOPIC_PROGRESS, JSON.stringify(data));
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("topicProgressChanged", { detail: data }));
  } catch (err) {
    console.warn("Failed to persist topic progress:", err);
  }
}
