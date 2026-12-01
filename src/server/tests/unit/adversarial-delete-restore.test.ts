import { expect, it, vi } from "vitest";
import { parseV2Data, type Dataset } from "../../restore/historical";
import { billing_statement } from "../../db/schema";

vi.mock("@/server/api/trpc", async () => {
  const { initTRPC } = await import("@trpc/server");
  const t = initTRPC.create();
  return { createTRPCRouter: t.router, privateProcedure: t.procedure };
});
import { billingStatementRouter } from "../../api/routers/billing-statement";

it("permite validar un respaldo del estado producido al eliminar una cuenta", async () => {
  const times = {
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  };
  const identity = {
    owner_id: "owner",
    doc_type: "CC",
    doc_number: "12345",
    expedition_place: null,
    telephone: null,
    is_active: 1,
    ...times,
  };
  const data: Dataset = {
    actors: [
      { ...identity, id: "c", name: "Cliente", type: "client" },
      { ...identity, id: "a", name: "Acreedor", type: "creditor" },
    ],
    statements: [
      {
        ...times,
        id: "b",
        owner_id: "owner",
        client_id: "c",
        creditor_id: "a",
        amount: 100,
        extra_info: "",
        status: "pending",
        show_item_amount: 1,
        pay_date: "2026-01-01",
        is_active: 1,
      },
    ],
    items: [
      {
        ...times,
        id: "i",
        owner_id: "owner",
        client_id: "c",
        billing_statement_id: "b",
        desc: "Servicio",
        amount: 100,
        status: "added",
        is_active: 1,
      },
    ],
  };
  expect(parseV2Data(data).ok).toBe(true);
  const tx = {
    select: () => ({
      from: () => ({
        where: () => ({ for: async () => [{ id: "b", status: "pending" }] }),
      }),
    }),
    update: (table: unknown) => ({
      set: (patch: Record<string, unknown>) => ({
        where: async () => {
          const row =
            table === billing_statement ? data.statements[0]! : data.items[0]!;
          if ("isActive" in patch) row.is_active = patch.isActive ? 1 : 0;
          if ("amount" in patch) row.amount = Number(patch.amount);
          if ("billing_statement_id" in patch)
            row.billing_statement_id = patch.billing_statement_id as
              string | null;
          if ("status" in patch) row.status = String(patch.status);
        },
      }),
    }),
  };
  const ctx = {
    user: { userId: "owner" },
    db: {
      transaction: (run: (value: typeof tx) => Promise<unknown>) => run(tx),
    },
  };
  const caller = billingStatementRouter.createCaller(
    ctx as unknown as Parameters<typeof billingStatementRouter.createCaller>[0],
  );
  await caller.mutations.delete({ id: "b" });
  expect(data.items[0]!.billing_statement_id).toBeNull();
  expect(data.statements[0]!.is_active).toBe(0);
  const restored = parseV2Data(data);
  expect(restored, JSON.stringify(restored)).toMatchObject({ ok: true });
});
