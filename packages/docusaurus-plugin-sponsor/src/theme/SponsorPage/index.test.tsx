/* eslint-disable react-perf/jsx-no-new-object-as-prop */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { SponsorConfig } from "../../types.js";

import SponsorPage from "./index.js";

vi.mock("./SponsorPage.module.css", () => ({
  default: new Proxy({}, { get: (_target, prop) => String(prop) }),
}));

vi.mock("qrcode", () => ({
  default: {
    toCanvas: vi.fn().mockResolvedValue(),
  },
}));

const fullConfig: SponsorConfig = {
  description: "If this work saves you time, consider supporting it.",
  platforms: [
    { type: "github-sponsors", username: "shibanet0" },
    { label: "Support on Patreon", type: "patreon", username: "shibanet0" },
    { type: "ko-fi", username: "shibanet0" },
    { type: "buy-me-a-coffee", username: "shibanet0" },
    { slug: "ovineko", type: "open-collective" },
    {
      address: "bc1q0000000000000000000000000000000",
      label: "BTC",
      network: "Bitcoin",
      type: "crypto",
    },
    {
      title: "Donate",
      type: "link",
      url: "https://example.com/donate",
    },
  ],
  title: "Support Ovineko",
  version: "1",
};

describe("SponsorPage", () => {
  it("renders with Layout wrapper and title", () => {
    render(<SponsorPage config={fullConfig} />);
    const layout = screen.getByTestId("layout");
    expect(layout).toHaveAttribute("data-title", "Support Ovineko");
  });

  it("renders title and description", () => {
    render(<SponsorPage config={fullConfig} />);
    expect(screen.getByText("Support Ovineko")).toBeInTheDocument();
    expect(
      screen.getByText("If this work saves you time, consider supporting it."),
    ).toBeInTheDocument();
  });

  it("renders all platform cards", () => {
    render(<SponsorPage config={fullConfig} />);
    expect(screen.getByText("GitHub Sponsors")).toBeInTheDocument();
    expect(screen.getByText("Support on Patreon")).toBeInTheDocument();
    expect(screen.getByText("Ko-fi")).toBeInTheDocument();
    expect(screen.getByText("Buy Me a Coffee")).toBeInTheDocument();
    expect(screen.getByText("Open Collective")).toBeInTheDocument();
    expect(screen.getByText("BTC")).toBeInTheDocument();
    expect(screen.getByText("Donate")).toBeInTheDocument();
  });

  it("renders crypto address with copy button", () => {
    render(<SponsorPage config={fullConfig} />);
    expect(screen.getByText("bc1q0000000000000000000000000000000")).toBeInTheDocument();
    expect(screen.getByText("Copy address")).toBeInTheDocument();
  });

  it("renders link platform with external link", () => {
    render(<SponsorPage config={fullConfig} />);
    const link = screen.getByText("https://example.com/donate");
    expect(link).toHaveAttribute("href", "https://example.com/donate");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders platform links with correct URLs", () => {
    render(<SponsorPage config={fullConfig} />);
    const githubLink = screen.getByText("Visit GitHub Sponsors");
    expect(githubLink).toHaveAttribute("href", "https://github.com/sponsors/shibanet0");

    const patreonLink = screen.getByText("Visit Support on Patreon");
    expect(patreonLink).toHaveAttribute("href", "https://www.patreon.com/shibanet0");
  });

  it("uses default title when not provided", () => {
    const config: SponsorConfig = { platforms: [], version: "1" };
    render(<SponsorPage config={config} />);
    const layout = screen.getByTestId("layout");
    expect(layout).toHaveAttribute("data-title", "Sponsor");
    expect(screen.getByText("Sponsor")).toBeInTheDocument();
  });

  it("does not render description when not provided", () => {
    const config: SponsorConfig = {
      platforms: [],
      title: "Test",
      version: "1",
    };
    render(<SponsorPage config={config} />);
    const paragraphs = document.querySelectorAll("p");
    expect(paragraphs).toHaveLength(0);
  });

  it("handles crypto platform without custom label (uses network name)", () => {
    const config: SponsorConfig = {
      platforms: [{ address: "0x123", network: "Ethereum", type: "crypto" }],
      version: "1",
    };
    render(<SponsorPage config={config} />);
    expect(screen.getByText("Ethereum")).toBeInTheDocument();
  });

  it("copy button calls clipboard API and shows copied state", async () => {
    const writeText = vi.fn().mockResolvedValue();
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    try {
      render(<SponsorPage config={fullConfig} />);
      const copyButton = screen.getByText("Copy address");
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(writeText).toHaveBeenCalledWith("bc1q0000000000000000000000000000000");
      });
      expect(screen.getByText("Copied!")).toBeInTheDocument();
    } finally {
      if (originalClipboard) {
        Object.defineProperty(navigator, "clipboard", originalClipboard);
      } else {
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
      }
    }
  });

  describe("new username-based platforms", () => {
    const platforms = [
      { expected: "https://liberapay.com/user1", label: "Liberapay", type: "liberapay" },
      { expected: "https://thanks.dev/user1", label: "thanks.dev", type: "thanks-dev" },
      { expected: "https://polar.sh/user1", label: "Polar", type: "polar" },
      { expected: "https://boosty.to/user1", label: "Boosty", type: "boosty" },
      { expected: "https://tipeee.com/user1", label: "Tipeee", type: "tipeee" },
      {
        expected: "https://subscribestar.com/user1",
        label: "SubscribeStar",
        type: "subscribestar",
      },
    ] as const;

    for (const { expected, label, type } of platforms) {
      it(`renders ${type} card with correct URL`, () => {
        const config: SponsorConfig = {
          platforms: [{ type, username: "user1" }],
          version: "1",
        };
        render(<SponsorPage config={config} />);
        expect(screen.getByText(label)).toBeInTheDocument();
        const link = screen.getByText(`Visit ${label}`);
        expect(link).toHaveAttribute("href", expected);
      });
    }
  });

  describe("new url-based platforms", () => {
    const platforms = [
      { label: "PayPal", type: "paypal", url: "https://paypal.me/user1" },
      { label: "Stripe", type: "stripe", url: "https://buy.stripe.com/test" },
      { label: "Donorbox", type: "donorbox", url: "https://donorbox.org/campaign" },
      { label: "NOWPayments", type: "nowpayments", url: "https://nowpayments.io/payment/test" },
    ] as const;

    for (const { label, type, url } of platforms) {
      it(`renders ${type} card with URL as clickable link`, () => {
        const config: SponsorConfig = {
          platforms: [{ type, url }],
          version: "1",
        };
        render(<SponsorPage config={config} />);
        expect(screen.getByText(label)).toBeInTheDocument();
        const link = screen.getByText(url);
        expect(link).toHaveAttribute("href", url);
        expect(link).toHaveAttribute("target", "_blank");
      });
    }
  });

  it("shows 'Show QR code' button on crypto cards", () => {
    render(<SponsorPage config={fullConfig} />);
    expect(screen.getByText("Show QR code")).toBeInTheDocument();
  });

  it("opens QR modal when 'Show QR code' is clicked", () => {
    render(<SponsorPage config={fullConfig} />);
    const qrButton = screen.getByText("Show QR code");
    fireEvent.click(qrButton);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Close")).toBeInTheDocument();
  });

  it("closes QR modal when close button is clicked", () => {
    render(<SponsorPage config={fullConfig} />);
    fireEvent.click(screen.getByText("Show QR code"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Close"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("copy button handles clipboard failure gracefully", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    try {
      render(<SponsorPage config={fullConfig} />);
      const copyButton = screen.getByText("Copy address");
      fireEvent.click(copyButton);

      await waitFor(() => {
        expect(writeText).toHaveBeenCalled();
      });
      expect(screen.getByText("Copy address")).toBeInTheDocument();
    } finally {
      if (originalClipboard) {
        Object.defineProperty(navigator, "clipboard", originalClipboard);
      } else {
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
      }
    }
  });
});
