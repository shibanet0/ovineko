import { useState } from "react";

import Layout from "@theme/Layout";

import type { SponsorConfig } from "../../types.js";

import styles from "./SponsorPage.module.css";

type Platform = SponsorConfig["platforms"][number];

interface SponsorPageProps {
  config: SponsorConfig;
}

const PLATFORM_META: Record<string, { emoji: string; getUrl?: (p: never) => string }> = {
  "buy-me-a-coffee": {
    emoji: "\u2615",
    getUrl: (p: { username: string }) => `https://www.buymeacoffee.com/${p.username}`,
  },
  crypto: { emoji: "\uD83E\uDE99" },
  "github-sponsors": {
    emoji: "\u2764\uFE0F",
    getUrl: (p: { username: string }) => `https://github.com/sponsors/${p.username}`,
  },
  "ko-fi": {
    emoji: "\u2615",
    getUrl: (p: { username: string }) => `https://ko-fi.com/${p.username}`,
  },
  link: { emoji: "\uD83D\uDD17" },
  "open-collective": {
    emoji: "\uD83C\uDF10",
    getUrl: (p: { slug: string }) => `https://opencollective.com/${p.slug}`,
  },
  patreon: {
    emoji: "\uD83C\uDFC6",
    getUrl: (p: { username: string }) => `https://www.patreon.com/${p.username}`,
  },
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

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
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

function PlatformCard({ platform }: { platform: Platform }) {
  const meta = PLATFORM_META[platform.type];
  const emoji = meta?.emoji ?? "\uD83D\uDCB0";
  const label = getPlatformLabel(platform);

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
        ) : (
          <a
            className={styles.link}
            href={meta?.getUrl?.(platform as never) ?? "#"}
            rel="noopener noreferrer"
            target="_blank"
          >
            Visit {label}
          </a>
        )}
      </div>
    </div>
  );
}
