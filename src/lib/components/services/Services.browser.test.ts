import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, type RenderResult } from "vitest-browser-svelte";
import Services from "./Services.svelte";
import { services, servicesIntro } from "#lib/content/services.ts";

type Screen = RenderResult<typeof Services>;

const section = (screen: Screen) =>
  screen.container.querySelector(".services") as HTMLElement;
const card = (n: number) =>
  document.getElementById(`service-card-${n}`) as HTMLButtonElement;
const dialog = () =>
  document.getElementById("service-dialog") as HTMLDialogElement;
const title = () => document.getElementById("service-title")?.textContent;
const columns = (screen: Screen) =>
  getComputedStyle(
    screen.container.querySelector(".grid") as HTMLElement,
  ).gridTemplateColumns.split(" ").length;
const button = (name: string) =>
  page.elementLocator(dialog()).getByRole("button", { name, exact: true });

afterEach(() => {
  if (dialog()?.open) dialog().close();
  document.body.style.paddingTop = "";
  window.scrollTo(0, 0);
});

describe("Services", () => {
  it("shows the headline and six cards, each named by its title with its proof as the description", async () => {
    const screen = await render(Services);
    await expect
      .element(
        screen.getByRole("heading", { level: 2, name: servicesIntro.headline }),
      )
      .toBeVisible();
    await expect.element(screen.getByText(servicesIntro.sub)).toBeVisible();
    expect(services).toHaveLength(6);
    for (const [i, service] of services.entries()) {
      const el = page.elementLocator(card(i + 1));
      await expect.element(el).toHaveAccessibleName(service.title);
      await expect
        .element(el)
        .toHaveAccessibleDescription(`${service.stat} ${service.context}`);
      expect(card(i + 1).getAttribute("aria-haspopup")).toBe("dialog");
    }
  });

  it("lays the cards out three by two on desktops, two across on tablets and one on phones", async () => {
    await page.viewport(1440, 900);
    const screen = await render(Services);
    expect(columns(screen)).toBe(3);
    await page.viewport(820, 1180);
    await expect.poll(() => columns(screen)).toBe(2);
    await page.viewport(390, 844);
    await expect.poll(() => columns(screen)).toBe(1);
  });

  it("fits the section within a 1280×720 screen", async () => {
    await page.viewport(1280, 720);
    const screen = await render(Services);
    const s = section(screen).getBoundingClientRect();
    const grid = (
      screen.container.querySelector(".grid") as HTMLElement
    ).getBoundingClientRect();
    expect(Math.round(s.height)).toBe(720);
    expect(grid.bottom).toBeLessThanOrEqual(s.bottom);
  });

  it("renders nothing in the lightbox until a card opens it", async () => {
    await render(Services);
    expect(dialog().open).toBe(false);
    expect(dialog().children).toHaveLength(0);
  });

  describe("lightbox", () => {
    it("opens the chosen service with its proof, and focuses Close", async () => {
      await page.viewport(1440, 900);
      await render(Services);
      await page.elementLocator(card(4)).click();
      expect(dialog().open).toBe(true);
      expect(title()).toBe(services[3]?.title);
      const proof = dialog().querySelector("aside.proof") as HTMLElement;
      await expect
        .element(page.elementLocator(proof))
        .toHaveAccessibleName("Proof");
      expect(proof.textContent).toContain(services[3]?.stat);
      expect(proof.textContent).toContain("QoreID");
      // Only the integrations service lists providers.
      expect(dialog().querySelector(".providers")).toBeNull();
      await expect
        .poll(() => document.activeElement)
        .toBe(dialog().querySelector(".close"));
      await expect
        .element(
          page
            .elementLocator(dialog())
            .getByRole("link", { name: "Start a conversation" }),
        )
        .toHaveAttribute("href", "/contact");
    });

    it("lists the providers on the integrations service", async () => {
      await render(Services);
      await page.elementLocator(card(1)).click();
      expect(
        [...dialog().querySelectorAll(".providers li")].map(
          (li) => li.textContent,
        ),
      ).toEqual(services[0]?.providers);
    });

    it("pages with the buttons and the arrow keys, wrapping round, and slides the way you went", async () => {
      await render(Services);
      await page.elementLocator(card(1)).click();
      const panel = () => dialog().querySelector(".panel") as HTMLElement;
      expect(panel().dataset.dir).toBe("open");

      await button("Previous service").click();
      expect(title()).toBe(services[5]?.title);
      expect(panel().dataset.dir).toBe("prev");
      await button("Next service").click();
      expect(title()).toBe(services[0]?.title);
      expect(panel().dataset.dir).toBe("next");

      await userEvent.keyboard("{ArrowRight}");
      expect(title()).toBe(services[1]?.title);
      await userEvent.keyboard("{ArrowLeft}");
      await userEvent.keyboard("{ArrowLeft}");
      expect(title()).toBe(services[5]?.title);
      // Other keys are left alone.
      await userEvent.keyboard("{ArrowDown}");
      expect(title()).toBe(services[5]?.title);
      expect(dialog().querySelector("[aria-live]")?.textContent).toBe(
        `${services[5]?.title}, service 6 of 6`,
      );
    });

    it("closes with Escape and hands focus to the card of the service on screen", async () => {
      await render(Services);
      await page.elementLocator(card(2)).click();
      await button("Next service").click();
      await userEvent.keyboard("{Escape}");
      await expect.poll(() => dialog().open).toBe(false);
      expect(document.activeElement).toBe(card(3));
    });

    it("closes from the Close button and from the dim area, but not from a click inside", async () => {
      await page.viewport(1440, 900);
      await render(Services);
      await page.elementLocator(card(1)).click();
      await page
        .elementLocator(dialog().querySelector(".intro") as HTMLElement)
        .click();
      expect(dialog().open).toBe(true);
      await button("Close").click();
      expect(dialog().open).toBe(false);

      await page.elementLocator(card(1)).click();
      await page.elementLocator(dialog()).click({ position: { x: 10, y: 10 } });
      expect(dialog().open).toBe(false);
    });

    it("becomes a full-height sheet on phones, with the proof straight after the intro", async () => {
      await page.viewport(390, 844);
      await render(Services);
      await page.elementLocator(card(1)).click();
      const panel = dialog().querySelector(".panel") as HTMLElement;
      await expect
        .poll(() => Math.round(panel.getBoundingClientRect().bottom))
        .toBe(844);
      const head = (
        dialog().querySelector(".head") as HTMLElement
      ).getBoundingClientRect();
      const proof = (
        dialog().querySelector(".proof") as HTMLElement
      ).getBoundingClientRect();
      const get = (
        dialog().querySelector(".get") as HTMLElement
      ).getBoundingClientRect();
      expect(proof.top).toBeGreaterThan(head.top);
      expect(get.top).toBeGreaterThan(proof.top);
    });
  });

  describe("entrance", () => {
    it("waits off screen, then plays in once scrolled to", async () => {
      document.body.style.paddingTop = "3000px";
      const screen = await render(Services);
      expect(section(screen).dataset.armed).toBe("true");
      expect(section(screen).dataset.revealed).toBeUndefined();
      expect(
        getComputedStyle(screen.container.querySelector(".cell") as HTMLElement)
          .opacity,
      ).toBe("0");

      section(screen).scrollIntoView();
      await expect.poll(() => section(screen).dataset.revealed).toBe("true");
      // The first card starts 210ms in and takes 800ms; CI machines can be slower.
      await expect
        .poll(
          () =>
            Number(
              getComputedStyle(
                screen.container.querySelector(".cell") as HTMLElement,
              ).opacity,
            ),
          { timeout: 3000 },
        )
        .toBeGreaterThan(0.99);
    });

    it("shows straight away, with no entrance, when already on screen", async () => {
      const screen = await render(Services);
      expect(section(screen).dataset.revealed).toBe("true");
      expect(section(screen).dataset.armed).toBeUndefined();
    });
  });

  it("asks the nav for sky glass", async () => {
    const screen = await render(Services);
    expect(section(screen).dataset.surface).toBe("sky");
  });
});
