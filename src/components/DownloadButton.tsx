import { useState } from "react";
import {
  ArrowDownload20Regular,
  Checkmark20Regular,
  Share20Regular,
} from "@fluentui/react-icons";
import { INSTALLER_URL, SITE_URL } from "../data/site";
import { useLang } from "../i18n";

const onPhone = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  // iPadOS says it is a Mac.
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** The Windows installer. On a phone, where an .exe is of no use, a way to
 * send the page to the computer instead. */
export function DownloadButton({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  const { t } = useLang();
  const [phone] = useState(onPhone);
  const [copied, setCopied] = useState(false);

  if (!phone) {
    return (
      <a className={`button button--accent ${className}`} href={INSTALLER_URL}>
        <ArrowDownload20Regular /> {label}
      </a>
    );
  }

  const url = `${SITE_URL}/#install`;
  const send = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Zen Fluent", url });
      } catch {
        /* closed without sharing */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* clipboard refused: the address bar still has it */
    }
  };
  return (
    <button
      type="button"
      className={`button button--accent ${className}`}
      onClick={send}>
      {copied ? <Checkmark20Regular /> : <Share20Regular />}{" "}
      <span aria-live="polite">
        {copied
          ? t("Link copied", "Lien copié")
          : t("Send the link to my PC", "Envoyer le lien à mon PC")}
      </span>
    </button>
  );
}
