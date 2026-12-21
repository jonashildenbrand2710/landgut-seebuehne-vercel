import assert from "node:assert/strict";
import test from "node:test";
import { leadContactFields } from "./contact-fields.ts";

test("a short-form repeat request preserves the existing name and phone", () => {
  assert.deepEqual(leadContactFields({ firstName: "Lea", lastName: "", phone: "" }, true), {});
});

test("new leads need only a first name; supplied legacy details are still accepted", () => {
  assert.deepEqual(leadContactFields({ firstName: "Lea", lastName: "", phone: "" }, false), { couple_name: "Lea", phone: "nicht angegeben" });
  assert.deepEqual(leadContactFields({ firstName: "Lea", lastName: "Beispiel", phone: "+49123456789" }, true), { couple_name: "Lea Beispiel", phone: "+49123456789" });
});
