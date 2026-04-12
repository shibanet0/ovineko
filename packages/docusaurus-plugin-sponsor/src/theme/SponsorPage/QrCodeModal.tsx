import { useCallback, useEffect, useRef } from "react";

import QRCode from "qrcode";

import styles from "./SponsorPage.module.css";

interface QrCodeModalProps {
  address: string;
  onClose: () => void;
}

export function QrCodeModal({ address, onClose }: QrCodeModalProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, address, { width: 256 }).catch(() => {});
    }
  }, [address]);

  useEffect(() => {
    overlayRef.current?.focus();
  }, []);

  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose],
  );

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- dialog overlay click-to-close is standard modal UX
    <div
      aria-label="QR code"
      aria-modal="true"
      className={styles.modalOverlay}
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
      ref={overlayRef}
      role="dialog"
      tabIndex={-1}
    >
      <div className={styles.modalBox}>
        <canvas ref={canvasRef} />
        <button className={styles.modalClose} onClick={onClose} type="button">
          Close
        </button>
      </div>
    </div>
  );
}
