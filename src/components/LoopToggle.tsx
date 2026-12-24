import { Pause16Regular, Play16Regular } from "@fluentui/react-icons";
import { useLang } from "../i18n";
import { reducedMotion, toggleLoops, useLoopsPaused } from "../motion";

/** Pauses or plays every looping demo of the site. */
export function LoopToggle({ compact = false }: { compact?: boolean }) {
  const paused = useLoopsPaused();
  const { t } = useLang();
  // With reduced motion the demos already stand still.
  if (reducedMotion()) return null;
  const label = paused
    ? t("Play the animations", "Lancer les animations")
    : t("Pause the animations", "Mettre les animations en pause");
  return (
    <button
      type="button"
      className={
        compact
          ? "icon-button icon-button--small"
          : "button button--subtle loop-toggle"
      }
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      onClick={toggleLoops}>
      {paused ? <Play16Regular aria-hidden /> : <Pause16Regular aria-hidden />}
      {!compact && label}
    </button>
  );
}
