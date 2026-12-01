// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { onlyNumberInput } from "@/lib/utils";
afterEach(cleanup);
it.each(["a", "c", "v"])(
  "permite el atajo Ctrl+%s en campos numéricos",
  (key) => {
    render(<input aria-label="Documento" onKeyDown={onlyNumberInput} />);
    expect(
      fireEvent.keyDown(screen.getByLabelText("Documento"), {
        key,
        ctrlKey: true,
      }),
    ).toBe(true);
  },
);
