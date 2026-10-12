import { describe, expect, it } from "vitest";
import { isValidPhone, maskPhone } from "./phone";
import { canAdminDeletePlan } from "./covers";

describe("celular obrigatório", () => {
  it("aceita celular com DDD", () => expect(isValidPhone("(21) 98765-4321")).toBe(true));
  it("recusa número sem DDD ou fixo", () => { expect(isValidPhone("98765-4321")).toBe(false); expect(isValidPhone("(21) 3333-4444")).toBe(false); });
  it("formata", () => expect(maskPhone("21987654321")).toBe("(21) 98765-4321"));
});

describe("exclusão de planos", () => {
  it("admin exclui institucional", () => expect(canAdminDeletePlan({ owner_id: null }, true)).toBe(true));
  it("admin não exclui plano pessoal de outro", () => expect(canAdminDeletePlan({ owner_id: "u1" }, true)).toBe(false));
  it("não-admin não exclui institucional", () => expect(canAdminDeletePlan({ owner_id: null }, false)).toBe(false));
});
