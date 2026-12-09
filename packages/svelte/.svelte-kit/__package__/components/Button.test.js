import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Button from "./Button.svelte";
import { textSnippet } from "../testUtils.js";
describe("Button", () => {
    it("renders the base .btn class with default variant/size (no modifier)", () => {
        render(Button, { props: { children: textSnippet("Execute") } });
        const button = screen.getByRole("button", { name: "Execute" });
        expect(button.className).toBe("btn");
        expect(button.getAttribute("type")).toBe("button");
    });
    it("maps variants and sizes to template modifier classes", () => {
        const cases = [
            [{ variant: "primary" }, "btn btn--primary"],
            [{ variant: "ghost", size: "sm" }, "btn btn--ghost btn--sm"],
            [
                { variant: "danger", size: "lg", block: true },
                "btn btn--danger btn--lg btn--block",
            ],
            [{ variant: "ok", size: "md" }, "btn btn--ok"],
        ];
        for (const [props, expected] of cases) {
            const { container, unmount } = render(Button, {
                props: { ...props, children: textSnippet("A") },
            });
            expect(container.querySelector("button").className).toBe(expected);
            unmount();
        }
    });
    it("loading adds .btn--loading, disables the button and marks aria-busy", () => {
        render(Button, {
            props: { loading: true, children: textSnippet("Run sync") },
        });
        const button = screen.getByRole("button", {
            name: "Run sync",
        });
        expect(button.className).toContain("btn--loading");
        expect(button.disabled).toBe(true);
        expect(button.getAttribute("aria-busy")).toBe("true");
    });
    it("renders leading and trailing icons as .ico spans", () => {
        render(Button, {
            props: { icon: "zap", iconRight: "external", children: textSnippet("Small") },
        });
        const button = screen.getByRole("button", { name: /Small/ });
        expect(button.querySelectorAll(".ico")).toHaveLength(2);
        expect(button.querySelector("svg")).not.toBeNull();
    });
    it("forwards native click handlers", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(Button, {
            props: { onclick: onClick, children: textSnippet("Purge") },
        });
        await user.click(screen.getByRole("button", { name: "Purge" }));
        expect(onClick).toHaveBeenCalledTimes(1);
    });
    it("appends consumer class without dropping component classes", () => {
        render(Button, {
            props: { variant: "primary", class: "custom", children: textSnippet("X") },
        });
        expect(screen.getByRole("button", { name: "X" }).className).toBe("btn btn--primary custom");
    });
});
