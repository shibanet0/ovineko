import { useCallback, useEffect, useRef, useState } from "react";

import QRCode from "qrcode";

import styles from "./SponsorPage.module.css";

interface QrCodeModalProps {
  address: string;
  label: string;
  onClose: () => void;
}

export function QrCodeModal({ address, label, onClose }: QrCodeModalProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<null | ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, address, { width: 256 }).catch(() => {});
    }
  }, [address]);

  useEffect(() => {
    overlayRef.current?.focus();
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Clipboard API unavailable (non-HTTPS, permissions denied, etc.)
    }
  };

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
        <h3 className={styles.modalTitle}>{label}</h3>
        <canvas ref={canvasRef} />
        <p className={styles.modalAddress}>{address}</p>
        <div className={styles.modalActions}>
          <button className={styles.copyButton} onClick={handleCopy} type="button">
            {copied ? "Copied!" : "Copy address"}
          </button>
          <button className={styles.modalClose} onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
