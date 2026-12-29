import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { registerPortalAccount } from "./portalAuthService.js";
import { validateLoginForm, validateRegistrationForm } from "./portalValidation.js";

const form = {
  username: "Vamshi",
  category: "organization",
  entityName: "Acme Technologies",
  email: "Admin@Acme.com",
  password: "Str0ng!Passw0rd",
  confirmPassword: "Str0ng!Passw0rd",
};

const realFetch = global.fetch;
let requests = [];
const answerWith = (status, data) => {
  requests = [];
  global.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return { ok: status < 400, status, json: async () => data };
  };
};

describe("portal form validation", () => {
  it("reports every wrong registration field", () => {
    const { errors } = validateRegistrationForm({ username: "", entityName: "", email: "no", password: "123", confirmPassword: "456" });
    assert.deepEqual(Object.keys(errors).sort(), ["confirmPassword", "email", "entityName", "password", "username"]);
  });

  it("needs an email and password to sign in", () => {
    assert.equal(validateLoginForm({ email: "", password: "" }).isValid, false);
  });
});

describe("portal registration", () => {
  afterEach(() => {
    global.fetch = realFetch;
  });

  it("does not call the server with an invalid form", async () => {
    answerWith(201, {});
    const result = await registerPortalAccount({ ...form, email: "no" });
    assert.equal(result.success, false);
    assert.equal(requests.length, 0);
  });

  it("sends the account to the API with cookies enabled", async () => {
    answerWith(201, { user: { email: "admin@acme.com" }, profile: { category: "organization" } });
    const result = await registerPortalAccount(form);
    assert.equal(result.success, true);
    assert.equal(requests[0].url, "/api/v1/auth/register/institution/");
    assert.equal(requests[0].credentials, "include");
    assert.equal(JSON.parse(requests[0].body).contact_name, "Vamshi");
  });

  it("maps server errors onto the form's field names", async () => {
    answerWith(400, { entity_name: ["Too short."] });
    const result = await registerPortalAccount(form);
    assert.deepEqual(result.errors, { entityName: "Too short." });
  });
});
