import { expect, it, vi } from "vitest";
vi.mock("@/server/api/trpc", async () => {
  const { initTRPC } = await import("@trpc/server");
  const t = initTRPC.create();
  return { createTRPCRouter: t.router, privateProcedure: t.procedure };
});
import { actorRouter } from "../../api/routers/actor";
it("no deja pendientes activos asociados a un cliente inaccesible tras eliminarlo", async () => {
  const client = { id: "c", ownerId: "owner", isActive: true };
  const item = { client_id: "c", status: "pending", isActive: true };
  const update = vi.fn();
  const db = {
    select: () => ({
      from: () => ({ where: () => ({ limit: async () => [item] }) }),
    }),
    update,
  };
  const caller = actorRouter.createCaller({
    user: { userId: "owner" },
    db,
  } as unknown as Parameters<typeof actorRouter.createCaller>[0]);
  await expect(
    caller.mutations.client.delete({ id: "c" }),
  ).rejects.toMatchObject({ code: "CONFLICT" });
  expect(update).not.toHaveBeenCalled();
  expect(client.isActive).toBe(true);
});
