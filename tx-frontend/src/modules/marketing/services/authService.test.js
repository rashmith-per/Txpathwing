import test from "node:test";
import assert from "node:assert/strict";
import {
  ROLE_CONFIGS,
  normalizeRole,
  getRoleDisplayName,
  getDashboardRouteForRole,
} from "./authService.js";

test("ROLE_CONFIGS defines all 4 portal roles and routes", () => {
  assert.equal(ROLE_CONFIGS.student.route, "/dashboard");
  assert.equal(ROLE_CONFIGS.instructor.route, "/instructor-dashboard");
  assert.equal(ROLE_CONFIGS.institution.route, "/institution-dashboard");
  assert.equal(ROLE_CONFIGS.admin.route, "/admin-dashboard");
});

test("normalizeRole maps aliases cleanly", () => {
  assert.equal(normalizeRole("Student"), "student");
  assert.equal(normalizeRole("mentor"), "instructor");
  assert.equal(normalizeRole("institution_admin"), "institution");
  assert.equal(normalizeRole("platform_admin"), "admin");
  assert.equal(normalizeRole("super admin"), "admin");
});

test("getRoleDisplayName returns expected labels", () => {
  assert.equal(getRoleDisplayName("student"), "Student");
  assert.equal(getRoleDisplayName("instructor"), "Instructor");
  assert.equal(getRoleDisplayName("institution"), "Institution");
  assert.equal(getRoleDisplayName("admin"), "Admin");
});

test("getDashboardRouteForRole maps each role to its authorized route", () => {
  assert.equal(getDashboardRouteForRole("student"), "/dashboard");
  assert.equal(getDashboardRouteForRole("instructor"), "/instructor-dashboard");
  assert.equal(getDashboardRouteForRole("institution"), "/institution-dashboard");
  assert.equal(getDashboardRouteForRole("admin"), "/admin-dashboard");
});
