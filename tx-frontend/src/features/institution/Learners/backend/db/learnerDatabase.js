/**
 * Learner Database Engine
 * Transactional IndexedDB persistence with memory caching and broadcast events.
 */

import { INITIAL_LEARNERS } from "./initialLearnersData.js";
import { LearnerModel } from "../models/LearnerModel.js";
import * as indexedDbStore from "./learnerIndexedDb.js";
import { queryLearners, computeStatistics } from "./learnerQueries.js";

const seedRecords = () => INITIAL_LEARNERS.map((learner) => LearnerModel.sanitize(learner));

class LearnerDatabase {
  constructor() {
    this.memoryStore = new Map();
    this.isInitialized = false;
    this.initPromise = null;
    this.db = null;

    // Load initial seed learners into memory cache immediately
    this._cache(seedRecords());
  }

  _cache(records) {
    records.forEach((record) => this.memoryStore.set(record.id, record));
  }

  async init() {
    if (this.isInitialized) return this;
    if (this.initPromise) return this.initPromise;

    this.initPromise = indexedDbStore.openLearnerDb().then(async (db) => {
      this.db = db;
      await this._loadFromIndexedDB();
      this.isInitialized = true;
      return this;
    });

    return this.initPromise;
  }

  async _loadFromIndexedDB() {
    if (!this.db) return;

    const records = await indexedDbStore.readAllRecords(this.db);
    if (!records) return;

    if (records.length === 0) {
      // First run: seed IndexedDB with initial learners
      const seeded = seedRecords();
      this._cache(seeded);
      await indexedDbStore.putRecords(this.db, seeded);
      return;
    }

    this.memoryStore.clear();
    this._cache(records);
  }

  async _persistRecord(record) {
    if (!this.db) return;
    return indexedDbStore.putRecord(this.db, record);
  }

  async _deleteRecord(id) {
    if (!this.db) return;
    return indexedDbStore.deleteRecord(this.db, id);
  }

  _notifyChange() {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new CustomEvent("institution_learners_updated"));
    }
  }

  /**
   * Retrieves all learners with filtering, search, sorting and pagination
   */
  async getAll(options = {}) {
    await this.init();
    return queryLearners(Array.from(this.memoryStore.values()), options);
  }

  /**
   * Retrieves single learner by ID
   */
  async getById(id) {
    await this.init();
    return this.memoryStore.get(id) || null;
  }

  /**
   * Retrieves single learner by email address
   */
  async getByEmail(email) {
    await this.init();
    const cleanEmail = (email || "").trim().toLowerCase();
    const records = Array.from(this.memoryStore.values());
    return records.find((learner) => learner.email.toLowerCase() === cleanEmail) || null;
  }

  /**
   * Retrieves single learner by unique Learner ID
   */
  async getByLearnerId(learnerId) {
    await this.init();
    const cleanId = (learnerId || "").trim().toUpperCase();
    const records = Array.from(this.memoryStore.values());
    return records.find((learner) => learner.learnerId.toUpperCase() === cleanId) || null;
  }

  /**
   * Creates a new learner record with validation and uniqueness checks
   */
  async create(data) {
    await this.init();

    // 1. Validate fields
    const validation = LearnerModel.validate(data, false);
    if (!validation.isValid) {
      throw new Error(`Validation Error: ${JSON.stringify(validation.errors)}`);
    }

    // 2. Prevent duplicate email
    const existingEmail = await this.getByEmail(data.email);
    if (existingEmail) {
      throw new Error(`A learner with email "${data.email}" already exists.`);
    }

    // 3. Prevent duplicate Learner ID
    if (data.learnerId) {
      const existingId = await this.getByLearnerId(data.learnerId);
      if (existingId) {
        throw new Error(`A learner with ID "${data.learnerId}" already exists.`);
      }
    }

    // 4. Sanitize and persist
    const sanitized = LearnerModel.sanitize(data);
    this.memoryStore.set(sanitized.id, sanitized);
    await this._persistRecord(sanitized);

    this._notifyChange();
    return sanitized;
  }

  /**
   * Updates an existing learner record
   */
  async update(id, updates) {
    await this.init();

    const existing = this.memoryStore.get(id);
    if (!existing) {
      throw new Error(`Learner with ID "${id}" not found.`);
    }

    // Validate updates
    const mergedCandidate = { ...existing, ...updates };
    const validation = LearnerModel.validate(mergedCandidate, true);
    if (!validation.isValid) {
      throw new Error(`Validation Error: ${JSON.stringify(validation.errors)}`);
    }

    // Check duplicate email
    if (updates.email && updates.email.toLowerCase() !== existing.email.toLowerCase()) {
      const emailConflict = await this.getByEmail(updates.email);
      if (emailConflict && emailConflict.id !== id) {
        throw new Error(`A learner with email "${updates.email}" already exists.`);
      }
    }

    // Check duplicate learner ID
    if (updates.learnerId && updates.learnerId.toUpperCase() !== existing.learnerId.toUpperCase()) {
      const idConflict = await this.getByLearnerId(updates.learnerId);
      if (idConflict && idConflict.id !== id) {
        throw new Error(`A learner with ID "${updates.learnerId}" already exists.`);
      }
    }

    const merged = LearnerModel.sanitize({
      ...existing,
      ...updates,
      id
    });

    this.memoryStore.set(id, merged);
    await this._persistRecord(merged);

    this._notifyChange();
    return merged;
  }

  /**
   * Deletes a learner record
   */
  async delete(id) {
    await this.init();

    const existing = this.memoryStore.get(id);
    if (!existing) {
      throw new Error(`Learner with ID "${id}" not found.`);
    }

    this.memoryStore.delete(id);
    await this._deleteRecord(id);

    this._notifyChange();
    return true;
  }

  /**
   * Calculates dynamic statistics based on current database records
   */
  async getStatistics() {
    await this.init();

    return computeStatistics(Array.from(this.memoryStore.values()));
  }

  /**
   * Resets database to initial seed data
   */
  async resetToSeed() {
    this.memoryStore.clear();
    this._cache(seedRecords());

    if (this.db) {
      indexedDbStore.replaceRecords(this.db, seedRecords());
    }

    this._notifyChange();
  }
}

export const learnerDatabase = new LearnerDatabase();
