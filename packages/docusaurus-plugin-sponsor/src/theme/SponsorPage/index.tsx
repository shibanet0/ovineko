import { useEffect, useRef, useState } from "react";

import Layout from "@theme/Layout";

import type { SponsorConfig } from "../../types";

import { QrCodeModal } from "./QrCodeModal";
import styles from "./SponsorPage.module.css";

type Platform = SponsorConfig["platforms"][number];

interface SponsorPageProps {
  config: SponsorConfig;
}

const PLATFORM_EMOJI: Record<string, string> = {
  boosty: "\uD83D\uDE80",
  "buy-me-a-coffee": "\u2615",
  crypto: "\uD83E\uDE99",
  donorbox: "\uD83C\uDF81",
  "github-sponsors": "\u2764\uFE0F",
  "ko-fi": "\u2615",
  liberapay: "\uD83C\uDF1F",
  link: "\uD83D\uDD17",
  nowpayments: "\uD83E\uDE99",
  "open-collective": "\uD83C\uDF10",
  patreon: "\uD83C\uDFC6",
  paypal: "\uD83D\uDCB3",
  polar: "\u2744\uFE0F",
  stripe: "\uD83D\uDCB3",
  subscribestar: "\u2B50",
  "thanks-dev": "\uD83D\uDE4F",
  tipeee: "\uD83C\uDF89",
};

export default function SponsorPage({ config }: SponsorPageProps): React.JSX.Element {
  return (
    <Layout title={config.title ?? "Sponsor"}>
      <main className={styles.page}>
        <div className="container">
          <div className={styles.header}>
            <h1 className={styles.title}>{config.title ?? "Sponsor"}</h1>
            {config.description && <p className={styles.description}>{config.description}</p>}
          </div>
          <div className={styles.grid}>
            {config.platforms.map((platform, index) => (
              <PlatformCard key={`${platform.type}-${index}`} platform={platform} />
            ))}
          </div>
        </div>
      </main>
    </Layout>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<null | ReturnType<typeof setTimeout>>(null);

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
      await navigator.clipboard.writeText(text);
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

  return (
    <button className={styles.copyButton} onClick={handleCopy} type="button">
      {copied ? "Copied!" : "Copy address"}
    </button>
  );
}

function getPlatformLabel(platform: Platform): string {
  if (platform.label) {
    return platform.label;
  }
  if (platform.type === "crypto") {
    return platform.network;
  }
  if (platform.type === "link") {
    return platform.title;
  }
  const names: Record<string, string> = {
    boosty: "Boosty",
    "buy-me-a-coffee": "Buy Me a Coffee",
    donorbox: "Donorbox",
    "github-sponsors": "GitHub Sponsors",
    "ko-fi": "Ko-fi",
    liberapay: "Liberapay",
    nowpayments: "NOWPayments",
    "open-collective": "Open Collective",
    patreon: "Patreon",
    paypal: "PayPal",
    polar: "Polar",
    stripe: "Stripe",
    subscribestar: "SubscribeStar",
    "thanks-dev": "thanks.dev",
    tipeee: "Tipeee",
  };
  return names[platform.type] ?? platform.type;
}

function getPlatformUrl(platform: Platform): string | undefined {
  switch (platform.type) {
    case "boosty": {
      return `https://boosty.to/${platform.username}`;
    }
    case "buy-me-a-coffee": {
      return `https://www.buymeacoffee.com/${platform.username}`;
    }
    case "donorbox":
    case "link":
    case "nowpayments":
    case "paypal":
    case "stripe": {
      return platform.url;
    }
    case "github-sponsors": {
      return `https://github.com/sponsors/${platform.username}`;
    }
    case "ko-fi": {
      return `https://ko-fi.com/${platform.username}`;
    }
    case "liberapay": {
      return `https://liberapay.com/${platform.username}`;
    }
    case "open-collective": {
      return `https://opencollective.com/${platform.slug}`;
    }
    case "patreon": {
      return `https://www.patreon.com/${platform.username}`;
    }
    case "polar": {
      return `https://polar.sh/${platform.username}`;
    }
    case "subscribestar": {
      return `https://subscribestar.com/${platform.username}`;
    }
    case "thanks-dev": {
      return `https://thanks.dev/${platform.username}`;
    }
    case "tipeee": {
      return `https://tipeee.com/${platform.username}`;
    }
    default: {
      return undefined;
    }
  }
}

const URL_DISPLAY_TYPES = new Set(["donorbox", "link", "nowpayments", "paypal", "stripe"]);

function CardBody({
  label,
  platform,
  url,
}: {
  label: string;
  platform: Platform;
  url: string | undefined;
}) {
  const [showQr, setShowQr] = useState(false);

  if (platform.type === "crypto") {
    return (
      <>
        <span className={styles.address}>{platform.address}</span>
        <div className={styles.cardActions}>
          <CopyButton text={platform.address} />
          <button className={styles.qrButton} onClick={() => setShowQr(true)} type="button">
            Show QR code
          </button>
        </div>
        {showQr && (
          <QrCodeModal address={platform.address} label={label} onClose={() => setShowQr(false)} />
        )}
      </>
    );
  }

  if (URL_DISPLAY_TYPES.has(platform.type)) {
    return (
      <a className={styles.link} href={url} rel="noopener noreferrer" target="_blank">
        {url}
      </a>
    );
  }

  if (url) {
    return (
      <a className={styles.link} href={url} rel="noopener noreferrer" target="_blank">
        Visit {label}
      </a>
    );
  }

  return null;
}

function PlatformCard({ platform }: { platform: Platform }) {
  const emoji = PLATFORM_EMOJI[platform.type] ?? "\uD83D\uDCB0";
  const label = getPlatformLabel(platform);
  const url = getPlatformUrl(platform);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardIcon}>{emoji}</span>
        <h3 className={styles.cardTitle}>{label}</h3>
      </div>
      <div className={styles.cardBody}>
        <CardBody label={label} platform={platform} url={url} />
      </div>
    </div>
  );
}
