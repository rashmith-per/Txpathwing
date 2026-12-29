import { describe, it } from "node:test";
import assert from "node:assert";
import { learningProgressService } from "./learningProgress.service.js";
import { COURSE_CATALOGUE, getCourseByIdOrCode } from "./courseCatalogue.data.js";

describe("Course Progress Calculation Engine", () => {
  const javaCourse = getCourseByIdOrCode("java-fs");

  it("verifies course catalogue is populated with courses", () => {
    assert.ok(Array.isArray(COURSE_CATALOGUE));
    assert.ok(COURSE_CATALOGUE.length > 0);
    assert.ok(COURSE_CATALOGUE.some((c) => c.id === "java-fs"));
  });

  it("calculates 0% overall progress when no topics are completed", () => {
    const metrics = learningProgressService.computeCourseProgress(javaCourse, {}, null);
    assert.strictEqual(metrics.overallProgressPercent, 0);
    assert.strictEqual(metrics.completedTopics, 0);
    assert.strictEqual(metrics.totalTopics, 16);
    assert.strictEqual(metrics.remainingTopics, 16);
    assert.strictEqual(metrics.totalModules, 4);
    assert.strictEqual(metrics.currentModule, "Module 1: Java Fundamentals & Core OOP");
    assert.strictEqual(metrics.nextIncompleteTopic.id, "top-java-1");
  });

  it("calculates exact mathematical progress (completed / total * 100)", () => {
    // Complete 4 topics out of 16 = exactly 25%
    const progressMap = {
      "top-java-1": { status: "completed" },
      "top-java-2": { status: "completed" },
      "top-java-3": { status: "completed" },
      "top-java-4": { status: "completed" },
    };

    const metrics = learningProgressService.computeCourseProgress(javaCourse, progressMap, "top-java-4");
    assert.strictEqual(metrics.overallProgressPercent, 25);
    assert.strictEqual(metrics.completedTopics, 4);
    assert.strictEqual(metrics.remainingTopics, 12);

    // Module 1 is completely finished (4/4 = 100%)
    assert.strictEqual(metrics.moduleProgress[0].progressPercent, 100);
    assert.strictEqual(metrics.moduleProgress[0].status, "Completed");

    // Current module advances to Module 2
    assert.strictEqual(metrics.currentModule, "Module 2: Collections Framework & Concurrency");
    assert.strictEqual(metrics.lastAccessedTopic.id, "top-java-4");
    assert.strictEqual(metrics.nextIncompleteTopic.id, "top-java-5");
  });

  it("calculates partial module progress and in-progress status correctly", () => {
    // 2 completed, 1 in-progress in Module 1
    const progressMap = {
      "top-java-1": { status: "completed" },
      "top-java-2": { status: "completed" },
      "top-java-3": { status: "in-progress" },
    };

    const metrics = learningProgressService.computeCourseProgress(javaCourse, progressMap, "top-java-3");
    // 2 / 16 = 12.5% -> rounded to 13%
    assert.strictEqual(metrics.overallProgressPercent, 13);
    assert.strictEqual(metrics.completedTopics, 2);
    assert.strictEqual(metrics.inProgressTopics, 1);
    assert.strictEqual(metrics.remainingTopics, 14);

    // Module 1 is 2/4 = 50%
    assert.strictEqual(metrics.moduleProgress[0].progressPercent, 50);
    assert.strictEqual(metrics.moduleProgress[0].status, "In Progress");
    assert.strictEqual(metrics.currentModule, "Module 1: Java Fundamentals & Core OOP");
  });
});
