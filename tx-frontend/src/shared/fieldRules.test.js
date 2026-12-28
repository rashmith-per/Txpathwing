import { test } from "node:test";
import assert from "node:assert/strict";
import { FIELD_RULES } from "./fieldRules.js";

/** [accepted, rejected] for each rule, compiled the way the browser does it. */
const SAMPLES = {
  email: [["user@domain.com", "faculty@academy.edu.in"], ["user@", "user@domain", "a b@c.com"]],
  phone: [["+91 98450 12345", "9876543210", "+91 40 6820 9000"], ["12345", "abcdefghij", "1".repeat(16)]],
  personName: [["Vamshi", "Dr. A. Sharma", "Meera Krishnan"], ["1234", "A", "   ", "ab12"]],
  orgName: [["Tech Academy", "3M"], ["12", " ", "a"]],
  title: [["AI Hackathon 2026"], ["123", "ab"]],
  place: [["Hyderabad, Telangana"], ["500001"]],
  url: [["https://example.com", "https://meet.example.com/your-room"], ["example.com", "https://abc"]],
  linkedin: [["https://linkedin.com/in/abc", "https://in.linkedin.com/in/abc"], ["https://example.com/abc"]],
  github: [["https://github.com/abc"], ["https://gitlab.com/abc"]],
  passOutYear: [["2026"], ["26", "abcd"]],
  score: [["8.5", "85%", "100"], ["101", "good"]],
  code: [["FSE-2026", "NEWYEAR25", "MICRO-ARCH"], ["A", "has space"]],
  certificateId: [["PW-2026-4F19-AK73"], ["PW-2026", "1234"]],
  duration: [["12 weeks", "60 mins", "2 Hours"], ["twelve", "12"]],
  price: [["₹4,999", "₹0", "499"], ["free!", "₹"]],
  dateText: [["25 Nov 2026, 10:00 AM", "Oct 24-26, 2026"], ["soon"]],
  timeRange: [["09:00 – 17:00", "9:00-17:30"], ["25:00 - 26:00", "morning"]],
  schedule: [["Weekends · 10:00 AM IST", "Mon, Wed, Fri · 6:00 PM – 8:00 PM"], ["sometime"]],
  contract: [["Jun 26 – May 27"], ["2026"]],
};

test("every field rule has samples", () => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), Object.keys(FIELD_RULES).sort());
});

Object.entries(SAMPLES).forEach(([name, [good, bad]]) => {
  test(`${name} rule`, () => {
    const regex = new RegExp(`^(?:${FIELD_RULES[name].pattern})$`, "v");
    assert.deepEqual(good.filter((value) => !regex.test(value)), []);
    assert.deepEqual(bad.filter((value) => regex.test(value)), []);
  });
});
