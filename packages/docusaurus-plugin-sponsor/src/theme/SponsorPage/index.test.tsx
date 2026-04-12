/* eslint-disable react-perf/jsx-no-new-object-as-prop */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { SponsorConfig } from "../../types.js";

import SponsorPage from "./index.js";

vi.mock("./SponsorPage.module.css", () => ({
  default: new Proxy({}, { get: (_target, prop) => String(prop) }),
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
      }
    }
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
      }
    }
  });
});
