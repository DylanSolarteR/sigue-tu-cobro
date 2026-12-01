// @vitest-environment jsdom
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { BillingListSkeleton, PendingItemsSkeleton } from "@/components/dashboard/Skeleton";
afterEach(cleanup);
it("reserva filtros y filas sin controles interactivos durante la carga", () => {
 const { container } = render(<BillingListSkeleton />);
 expect(screen.getAllByRole("status")).toHaveLength(1);
 expect(container.querySelectorAll("[data-skeleton-row]")).toHaveLength(3);
 expect(container.querySelectorAll("button,input,a")).toHaveLength(0);
});
it("reserva filas de conceptos con el mismo contenedor de seleccion", () => {
 const { container } = render(<PendingItemsSkeleton label="Cargando conceptos" />);
 expect(screen.getByRole("status", { name: "Cargando conceptos" })).toBeTruthy();
 expect(container.querySelectorAll("[data-skeleton-row]")).toHaveLength(3);
});
