import { describe, expect, it } from "vitest";
import { canEditPlanCover, canSeePlan } from "./covers";
describe("plan permissions", () => {
  it("personal plan visible only to its owner", () => { expect(canSeePlan({ owner_id: "a" }, "a")).toBe(true); expect(canSeePlan({ owner_id: "a" }, "b")).toBe(false); });
  it("institutional plan visible to everyone", () => { expect(canSeePlan({ owner_id: null }, "b")).toBe(true); });
  it("only staff edit institutional cover", () => { expect(canEditPlanCover({ owner_id: null }, "b", false)).toBe(false); expect(canEditPlanCover({ owner_id: null }, "b", true)).toBe(true); });
  it("owner edits personal cover, staff do not", () => { expect(canEditPlanCover({ owner_id: "a" }, "a", false)).toBe(true); expect(canEditPlanCover({ owner_id: "a" }, "b", true)).toBe(false); });
});
