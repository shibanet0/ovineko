/* eslint-disable react-perf/jsx-no-new-function-as-prop */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { QrCodeModal } from "./QrCodeModal.js";

vi.mock("./SponsorPage.module.css", () => ({
  default: new Proxy({}, { get: (_target, prop) => String(prop) }),
}));

vi.mock("qrcode", () => ({
  default: {
    toCanvas: vi.fn().mockResolvedValue(),
  },
}));

describe("QrCodeModal", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders a canvas and close button", () => {
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={() => {}}
      />,
    );
    expect(document.querySelector("canvas")).toBeInTheDocument();
    expect(screen.getByText("Close")).toBeInTheDocument();
  });

  it("renders the label as modal title", () => {
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={() => {}}
      />,
    );
    expect(screen.getByText("Bitcoin")).toBeInTheDocument();
  });

  it("renders the address inside the modal", () => {
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={() => {}}
      />,
    );
    expect(screen.getByText("bc1q0000000000000000000000000000000")).toBeInTheDocument();
  });

  it("renders a copy button inside the modal", () => {
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={() => {}}
      />,
    );
    expect(screen.getByText("Copy address")).toBeInTheDocument();
  });

  it("calls QRCode.toCanvas on mount", async () => {
    const { default: QRCode } = await import("qrcode");
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={() => {}}
      />,
    );
    expect(QRCode.toCanvas).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      "bc1q0000000000000000000000000000000",
      {
        width: 256,
      },
    );
  });

  it("closes on overlay click", () => {
    const onClose = vi.fn();
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={onClose}
      />,
    );
    const overlay = screen.getByRole("dialog");
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when clicking inside the modal box", () => {
    const onClose = vi.fn();
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={onClose}
      />,
    );
    const closeButton = screen.getByText("Close");
    // Click an element inside the modal box, not the overlay
    fireEvent.click(closeButton.parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes on Escape key", () => {
    const onClose = vi.fn();
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={onClose}
      />,
    );
    const overlay = screen.getByRole("dialog");
    fireEvent.keyDown(overlay, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on close button click", () => {
    const onClose = vi.fn();
    render(
      <QrCodeModal
        address="bc1q0000000000000000000000000000000"
        label="Bitcoin"
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByText("Close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("copy button calls clipboard API and shows copied state", async () => {
    const writeText = vi.fn().mockResolvedValue();
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    try {
      render(
        <QrCodeModal
          address="bc1q0000000000000000000000000000000"
          label="Bitcoin"
          onClose={() => {}}
        />,
      );
      fireEvent.click(screen.getByText("Copy address"));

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

  it("copy button handles clipboard failure gracefully", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    try {
      render(
        <QrCodeModal
          address="bc1q0000000000000000000000000000000"
          label="Bitcoin"
          onClose={() => {}}
        />,
      );
      fireEvent.click(screen.getByText("Copy address"));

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
