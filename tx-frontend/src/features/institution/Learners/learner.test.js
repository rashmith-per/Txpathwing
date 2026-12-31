import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LearnerModel } from "./LearnerModel.js";

describe("Learner Management Module", () => {
  describe("1. Learner Model Validation & Sanitization", () => {
    it("validates valid learner entity without errors", () => {
      const valid = {
        fullName: "Test Learner",
        email: "test.learner@kits.edu",
        phone: "+91 98765 12345",
        department: "CSE",
        course: "Full Stack Engineering",
        batch: "2026–27",
        learnerId: "LRN-2026-9999"
      };

      const result = LearnerModel.validate(valid, false);
      assert.equal(result.isValid, true);
      assert.equal(Object.keys(result.errors).length, 0);
    });

    it("rejects invalid email formats", () => {
      const invalid = {
        fullName: "Test Learner",
        email: "invalid-email-address",
        phone: "+91 98765 12345",
        department: "CSE",
        course: "Full Stack Engineering",
        batch: "2026–27",
        learnerId: "LRN-2026-9999"
      };

      const result = LearnerModel.validate(invalid, false);
      assert.equal(result.isValid, false);
      assert.ok(result.errors.email);
    });

    it("rejects invalid phone numbers and missing required fields", () => {
      const invalid = {
        fullName: "",
        email: "",
        phone: "123", // too short
        department: "",
        course: "",
        batch: ""
      };

      const result = LearnerModel.validate(invalid, false);
      assert.equal(result.isValid, false);
      assert.ok(result.errors.fullName);
      assert.ok(result.errors.email);
      assert.ok(result.errors.phone);
      assert.ok(result.errors.department);
      assert.ok(result.errors.course);
      assert.ok(result.errors.batch);
    });

    it("generates correctly formatted Learner IDs", () => {
      const id = LearnerModel.generateLearnerId();
      assert.ok(/^LRN-\d{4}-\d{4}$/.test(id));
    });
  });
});
