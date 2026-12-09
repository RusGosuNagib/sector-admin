import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button.js";

describe("Button", () => {
  it("renders the base .btn class with default variant/size (no modifier)", () => {
    render(<Button>Execute</Button>);
    const button = screen.getByRole("button", { name: "Execute" });
    expect(button.className).toBe("btn");
    expect(button.getAttribute("type")).toBe("button");
  });

  it("maps variants and sizes to template modifier classes", () => {
    const { rerender } = render(<Button variant="primary">A</Button>);
    expect(screen.getByRole("button", { name: "A" }).className).toBe(
      "btn btn--primary"
    );

    rerender(<Button variant="ghost" size="sm">B</Button>);
    expect(screen.getByRole("button", { name: "B" }).className).toBe(
      "btn btn--ghost btn--sm"
    );

    rerender(
      <Button variant="danger" size="lg" block>
        C
      </Button>
    );
    expect(screen.getByRole("button", { name: "C" }).className).toBe(
      "btn btn--danger btn--lg btn--block"
    );

    rerender(
      <Button variant="ok" size="md">
        D
      </Button>
    );
    expect(screen.getByRole("button", { name: "D" }).className).toBe("btn btn--ok");
  });

  it("loading adds .btn--loading, disables the button and marks aria-busy", () => {
    render(<Button loading>Run sync</Button>);
    const button = screen.getByRole("button", {
      name: "Run sync",
    }) as HTMLButtonElement;
    expect(button.className).toContain("btn--loading");
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("renders leading and trailing icons as .ico spans", () => {
    render(
      <Button icon="zap" iconRight="external">
        Small
      </Button>
    );
    const button = screen.getByRole("button", { name: /Small/ });
    expect(button.querySelectorAll(".ico")).toHaveLength(2);
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("forwards click handlers", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Purge</Button>);
    await user.click(screen.getByRole("button", { name: "Purge" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("appends consumer className without dropping component classes", () => {
    render(
      <Button variant="primary" className="custom">
        X
      </Button>
    );
    expect(screen.getByRole("button", { name: "X" }).className).toBe(
      "btn btn--primary custom"
    );
  });
});
