import test from "node:test";
import assert from "node:assert/strict";
import {
  ROLE_CONFIGS,
  getDashboardRouteForRole,
  toLoginPortal,
  validateAuthForm,
} from "./authService.js";

const form = {
  full_name: "Aditya Reddy",
  email: "learner@example.com",
  phone: "9876543210",
  college: "Test College",
  password: "Str0ng!Passw0rd",
  confirm_password: "Str0ng!Passw0rd",
};

test("there are login screens for the three portals only", () => {
  assert.deepEqual(Object.keys(ROLE_CONFIGS).sort(), ["institution", "management", "student"]);
  assert.equal(ROLE_CONFIGS.management.welcomeHeading, "Welcome, Management");
});

test("instructor and admin sign in through the management portal", () => {
  assert.equal(toLoginPortal("instructor"), "management");
  assert.equal(toLoginPortal("Admin"), "management");
  assert.equal(toLoginPortal("institution"), "institution");
  assert.equal(toLoginPortal("hackathon_admin"), "student");
  assert.equal(toLoginPortal(""), "student");
});

test("each role has its own dashboard", () => {
  assert.deepEqual(["student", "institution", "instructor", "admin", "nobody"].map(getDashboardRouteForRole), [
    "/dashboard", "/institution-dashboard", "/instructor-dashboard", "/admin-dashboard", "/",
  ]);
});

test("sign-in needs a valid email and any non-empty password", () => {
  assert.deepEqual(validateAuthForm({ ...form, password: "x" }, true), {});
  assert.deepEqual(Object.keys(validateAuthForm({ ...form, email: "bad", password: "" }, true)), ["email", "password"]);
});

test("sign-up checks name, mobile number and password", () => {
  assert.deepEqual(validateAuthForm(form, false), {});
  const bad = { ...form, full_name: "Al", phone: "12345", password: "short", confirm_password: "other" };
  assert.deepEqual(Object.keys(validateAuthForm(bad, false)).sort(), ["confirm_password", "full_name", "password", "phone"]);
});
