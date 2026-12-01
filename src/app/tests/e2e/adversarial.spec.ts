import { test, expect, control } from "./fixtures";

test("guardar solo notas en una pestaña antigua no revierte el pago de otra", async ({
  page,
  context,
  request,
}) => {
  const account = (await control(request)).accounts.find(
    (entry) => entry.status === "pending",
  )!;
  await page.goto("/dashboard/cuentas-cobro");
  const firstPending = (tab: typeof page) =>
    tab
      .getByRole("list", { name: "Cuentas de cobro" })
      .locator(":scope > li")
      .filter({ has: tab.getByText("Pendiente", { exact: true }) })
      .first();
  await firstPending(page)
    .getByRole("button", { name: /^Editar cuenta/ })
    .click();
  await expect(page.getByLabel("Información adicional")).toBeVisible();
  const otherTab = await context.newPage();
  await otherTab.goto("/dashboard/cuentas-cobro");
  await firstPending(otherTab)
    .getByRole("button", { name: "Marcar pagada", exact: true })
    .click();
  await expect
    .poll(
      async () =>
        (await control(request)).accounts.find(
          (entry) => entry.id === account.id,
        )?.status,
    )
    .toBe("paid");
  await page.getByLabel("Información adicional").fill("Cambio solo las notas");
  await page
    .getByRole("button", { name: "Guardar cambios", exact: true })
    .click();
  await expect(page.locator("[data-billing-editor]")).toHaveCount(0);
  expect(
    (await control(request)).accounts.find((entry) => entry.id === account.id)
      ?.status,
  ).toBe("paid");
  await otherTab.close();
});

test("un rechazo de red libera el editor de ítems y permite reintentar", async ({
  page,
}) => {
  await page.goto("/dashboard/cuentas-cobro");
  const row = page
    .getByRole("list", { name: "Cuentas de cobro" })
    .locator(":scope > li")
    .filter({ has: page.getByText("Pendiente", { exact: true }) })
    .first();
  await row.getByRole("button", { name: /^Editar cuenta/ }).click();
  const description = page.getByLabel("Descripción del ítem", { exact: true });
  await expect(description).toBeEnabled();
  await description.fill("Borrador antes de perder conexión");
  await page.route("**/dashboard/cuentas-cobro", (route) =>
    route.request().method() === "POST"
      ? route.abort("internetdisconnected")
      : route.continue(),
  );
  const save = page.getByRole("button", { name: "Guardar ítem", exact: true });
  await save.click();
  await expect(save).toBeEnabled({ timeout: 2000 });
  await expect(description).toHaveValue("Borrador antes de perder conexión");
});

test("editor y accion de cobro respetan bordes finos y espacio interior", async ({
  page,
}, testInfo) => {
  await page.goto("/dashboard/cuentas-cobro");
  const row = page
    .getByRole("list", { name: "Cuentas de cobro" })
    .locator(":scope > li")
    .filter({ has: page.getByText("Pendiente", { exact: true }) })
    .first();
  const edit = row.getByRole("button", { name: /^Editar cuenta/ });
  await edit.click();
  await expect(
    row.getByText("Cerrar edici\u00f3n", { exact: true }),
  ).toBeVisible();
  const form = page
    .getByLabel("Informaci\u00f3n adicional")
    .locator("..")
    .locator("..");
  const padding = await form.evaluate((node) =>
    parseFloat(getComputedStyle(node).paddingLeft),
  );
  expect(padding).toBeGreaterThanOrEqual(16);
  for (const state of ["normal", "hover", "focus"]) {
    if (state === "hover") await edit.hover();
    if (state === "focus") await edit.focus();
    expect(
      await edit.evaluate((node) =>
        parseFloat(getComputedStyle(node).borderTopWidth),
      ),
    ).toBeLessThanOrEqual(1);
  }
  await page.screenshot({
    path: testInfo.outputPath("editor.png"),
    fullPage: true,
  });
  await page.goto("/dashboard/items");
  await page.getByRole("combobox", { name: "Cliente" }).click();
  await page.getByRole("option").nth(1).click();
  const footer = page.getByRole("group", { name: "Preparar cuenta de cobro" });
  const create = footer.getByRole("link", { name: "Crear cuenta de cobro" });
  await expect(create).toBeVisible();
  expect(
    await create.evaluate((node) =>
      parseFloat(getComputedStyle(node).borderTopWidth),
    ),
  ).toBeLessThanOrEqual(1);
  await page.screenshot({
    path: testInfo.outputPath("items-footer.png"),
    fullPage: true,
  });
});
