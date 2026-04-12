import { useEffect, useRef, useState } from "react";

import Layout from "@theme/Layout";

import type { SponsorConfig } from "../../types.js";

import styles from "./SponsorPage.module.css";

type Platform = SponsorConfig["platforms"][number];

interface SponsorPageProps {
  config: SponsorConfig;
}

const PLATFORM_EMOJI: Record<string, string> = {
  "buy-me-a-coffee": "\u2615",
  crypto: "\uD83E\uDE99",
  "github-sponsors": "\u2764\uFE0F",
  "ko-fi": "\u2615",
  link: "\uD83D\uDD17",
  "open-collective": "\uD83C\uDF10",
  patreon: "\uD83C\uDFC6",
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
    "buy-me-a-coffee": "Buy Me a Coffee",
    "github-sponsors": "GitHub Sponsors",
    "ko-fi": "Ko-fi",
    "open-collective": "Open Collective",
    patreon: "Patreon",
  };
  return names[platform.type] ?? platform.type;
}

function getPlatformUrl(platform: Platform): string | undefined {
  switch (platform.type) {
    case "buy-me-a-coffee": {
      return `https://www.buymeacoffee.com/${platform.username}`;
    }
    case "github-sponsors": {
      return `https://github.com/sponsors/${platform.username}`;
    }
    case "ko-fi": {
      return `https://ko-fi.com/${platform.username}`;
    }
    case "open-collective": {
      return `https://opencollective.com/${platform.slug}`;
    }
    case "patreon": {
      return `https://www.patreon.com/${platform.username}`;
    }
    default: {
      return undefined;
    }
  }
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
        {platform.type === "crypto" ? (
          <>
            <span className={styles.address}>{platform.address}</span>
            <CopyButton text={platform.address} />
          </>
        ) : platform.type === "link" ? (
          <a className={styles.link} href={platform.url} rel="noopener noreferrer" target="_blank">
            {platform.url}
          </a>
        ) : url ? (
          <a className={styles.link} href={url} rel="noopener noreferrer" target="_blank">
            Visit {label}
          </a>
        ) : null}
      </div>
    </div>
  );
}
