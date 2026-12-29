/** Low-level IndexedDB adapter for the learner store. */

const DB_NAME = "TX_Pathwing_Learners_DB_v2";
const DB_VERSION = 1;
const STORE_NAME = "learners";

const createStore = (db) => {
  if (db.objectStoreNames.contains(STORE_NAME)) return;
  const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
  store.createIndex("email", "email", { unique: true });
  store.createIndex("learnerId", "learnerId", { unique: true });
  store.createIndex("department", "department", { unique: false });
  store.createIndex("batch", "batch", { unique: false });
  store.createIndex("status", "status", { unique: false });
};

/** Resolves with the database, or null when IndexedDB is unavailable or fails to open. */
export const openLearnerDb = () =>
  new Promise((resolve) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      resolve(null);
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => createStore(event.target.result);
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = () => resolve(null);
  });

export const readAllRecords = (db) =>
  new Promise((resolve) => {
    const request = db.transaction([STORE_NAME], "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => resolve(null);
  });

export const putRecords = (db, records) =>
  new Promise((resolve) => {
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    records.forEach((record) => store.put(record));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => resolve();
  });

const writeSafely = (db, write) =>
  new Promise((resolve) => {
    try {
      const transaction = db.transaction([STORE_NAME], "readwrite");
      write(transaction.objectStore(STORE_NAME));
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });

export const putRecord = (db, record) => writeSafely(db, (store) => store.put(record));

export const deleteRecord = (db, id) => writeSafely(db, (store) => store.delete(id));

export const replaceRecords = (db, records) => {
  const store = db.transaction([STORE_NAME], "readwrite").objectStore(STORE_NAME);
  store.clear();
  records.forEach((record) => store.put(record));
};
