/* eslint-disable react-perf/jsx-no-new-function-as-prop */
import { fireEvent, render, screen } from "@testing-library/react";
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
    render(<QrCodeModal address="bc1q0000000000000000000000000000000" onClose={() => {}} />);
    expect(document.querySelector("canvas")).toBeInTheDocument();
    expect(screen.getByText("Close")).toBeInTheDocument();
  });

  it("calls QRCode.toCanvas on mount", async () => {
    const { default: QRCode } = await import("qrcode");
    render(<QrCodeModal address="bc1q0000000000000000000000000000000" onClose={() => {}} />);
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
    render(<QrCodeModal address="bc1q0000000000000000000000000000000" onClose={onClose} />);
    const overlay = screen.getByRole("dialog");
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when clicking the modal box", () => {
    const onClose = vi.fn();
    render(<QrCodeModal address="bc1q0000000000000000000000000000000" onClose={onClose} />);
    const closeButton = screen.getByText("Close");
    // Click the modal box (parent of close button), not the overlay
    fireEvent.click(closeButton.parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes on Escape key", () => {
    const onClose = vi.fn();
    render(<QrCodeModal address="bc1q0000000000000000000000000000000" onClose={onClose} />);
    const overlay = screen.getByRole("dialog");
    fireEvent.keyDown(overlay, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on close button click", () => {
    const onClose = vi.fn();
    render(<QrCodeModal address="bc1q0000000000000000000000000000000" onClose={onClose} />);
    fireEvent.click(screen.getByText("Close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
