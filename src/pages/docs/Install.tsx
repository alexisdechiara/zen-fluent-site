import { useEffect, type KeyboardEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Open16Regular } from "@fluentui/react-icons";
import { DownloadButton } from "../../components/DownloadButton";
import { CopyField } from "../../components/CopyField";
import {
  docUrl,
  ENHANCED_URL,
  INSTALLER_DOCS_URL,
  INSTALLER_SCRIPT_URL,
  MICA_URL,
  REPO,
  SINE_URL,
  ZEN_MIN_VERSION,
  ZEN_URL,
} from "../../data/site";
import { useLang } from "../../i18n";
import { Breadcrumb, DocsHeader, DocsPage, DocsPager } from "./parts";

const tabs = [
  { id: "installer", label: ["Installer", "Installateur"] },
  { id: "command-line", label: ["Command line", "Ligne de commande"] },
  { id: "sine", label: ["Sine", "Sine"] },
] as const;

/** The sections that live in one tab: a link to them opens it. */
const tabOf: Record<string, Tab> = {
  "#parameters": "command-line",
  "#enhanced": "sine",
};

type Tab = (typeof tabs)[number]["id"];

const parameters: [string, string, string][] = [
  [
    "-NoGui",
    "No window: install with the parameters below.",
    "Sans fenêtre : installe avec les paramètres ci-dessous.",
  ],
  [
    "-Edition",
    "Zen Browser (default) or Zen Twilight.",
    "Zen Browser (par défaut) ou Zen Twilight.",
  ],
  [
    "-ZenDir",
    "Zen's folder (with zen.exe), instead of -Edition.",
    "Le dossier de Zen (avec zen.exe), à la place de -Edition.",
  ],
  [
    "-ProfilePath",
    "The profile folder. Default: the one the edition opens.",
    "Le dossier du profil. Par défaut : celui qu'ouvre l'édition.",
  ],
  [
    "-Enhanced",
    "Also install Zen Fluent Enhanced (needs -AllowUnsafeJs).",
    "Installe aussi Zen Fluent Enhanced (demande -AllowUnsafeJs).",
  ],
  [
    "-AllowUnsafeJs",
    "Consent to set sine.allow-unsafe-js.",
    "Accepte de régler sine.allow-unsafe-js.",
  ],
  [
    "-Ref",
    "Branch or tag of the repository to install (main).",
    "Branche ou tag du dépôt à installer (main).",
  ],
  [
    "-ReinstallSine",
    "Install Sine even when it is there.",
    "Installe Sine même s'il est déjà là.",
  ],
  [
    "-Uninstall",
    "Remove both mods (with -RemoveSettings, -RemoveSine).",
    "Retire les deux mods (avec -RemoveSettings, -RemoveSine).",
  ],
];

export function Install() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const { lang, t } = useLang();
  const asked = tabs.find((x) => x.id === params.get("tabs"))?.id;
  const tab: Tab = tabOf[hash] ?? asked ?? "installer";

  const show = (id: Tab, keepHash = false) => {
    const next = new URLSearchParams(params);
    next.set("tabs", id);
    // Setting the parameters drops the anchor: put it back when it chose.
    if (keepHash) navigate({ search: `?${next}`, hash }, { replace: true });
    else setParams(next, { replace: true });
  };

  // The anchor chose the tab: keep it once the reader goes to another one.
  useEffect(() => {
    if (tab !== (asked ?? "installer")) show(tab, true);
  });

  // Arrow keys go from tab to tab, as in WinUI's TabView.
  const onTabKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = tabs.findIndex((x) => x.id === tab);
    const { id } = tabs[(at + step + tabs.length) % tabs.length];
    show(id);
    document.getElementById(`tab-${id}`)?.focus();
  };

  const tocFor: Record<Tab, { id: string; label: string }[]> = {
    installer: [
      { id: "run", label: t("Run the installer", "Lancer l'installateur") },
      { id: "what-it-does", label: t("What it does", "Ce qu'il fait") },
    ],
    "command-line": [
      {
        id: "run",
        label: t("Run it without the window", "Le lancer sans fenêtre"),
      },
      { id: "parameters", label: t("Parameters", "Paramètres") },
    ],
    sine: [
      { id: "run", label: t("Install with Sine", "Installer avec Sine") },
      {
        id: "enhanced",
        label: t("Add Zen Fluent Enhanced", "Ajouter Zen Fluent Enhanced"),
      },
    ],
  };

  const toc = [
    ...tocFor[tab],
    { id: "mica", label: t("Mica on Windows 11", "Mica sous Windows 11") },
    { id: "linux", label: t("Blur on Linux", "Flou sous Linux") },
    { id: "updates", label: t("Updates", "Mises à jour") },
    { id: "uninstall", label: t("Uninstall", "Désinstaller") },
  ];

  const enhancedLabel = t(
    "the Zen Fluent Enhanced address",
    "l'adresse de Zen Fluent Enhanced",
  );

  return (
    <DocsPage toc={toc}>
      <Breadcrumb
        items={[
          { label: t("Docs", "Documentation"), to: "/docs" },
          { label: t("Install", "Installation") },
        ]}
      />
      <DocsHeader
        title={t("Install Zen Fluent", "Installer Zen Fluent")}
        tools={
          <a className="button" href={docUrl("installation.md", lang)}>
            {t("Installation guide", "Guide d'installation")} <Open16Regular />
          </a>
        }
      />
      <p className="docs-lead">
        {t(
          `You need Zen Browser or Zen Twilight ${ZEN_MIN_VERSION} or later. On Windows, the installer adds everything else; on Linux and macOS, install it with Sine, the mod manager for Zen.`,
          `Il faut Zen Browser ou Zen Twilight ${ZEN_MIN_VERSION} ou plus récent. Sous Windows, l'installateur ajoute tout le reste ; sous Linux et macOS, installez-le avec Sine, le gestionnaire de mods de Zen.`,
        )}
      </p>

      <div
        className="docs-tabs"
        role="tablist"
        aria-label={t("How to install", "Comment installer")}>
        {tabs.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={tab === x.id}
            aria-controls="install-panel"
            className="docs-tabs__tab"
            tabIndex={tab === x.id ? 0 : -1}
            onKeyDown={onTabKey}
            onClick={() => show(x.id)}>
            {t(x.label[0], x.label[1])}
          </button>
        ))}
      </div>

      <div
        id="install-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="docs-tabpanel">
        {tab === "installer" && (
          <>
            <h2 id="run">{t("Run the installer", "Lancer l'installateur")}</h2>
            <ol className="docs-steps">
              <li>
                {t(
                  "Download the installer, from the latest release:",
                  "Téléchargez l'installateur, depuis la dernière version :",
                )}
                <DownloadButton
                  className="docs-steps__action"
                  label={t(
                    "Download ZenFluentSetup.exe",
                    "Télécharger ZenFluentSetup.exe",
                  )}
                />
              </li>
              <li>
                {t(
                  <>
                    Close Zen and run the file. It is not signed yet, so Windows
                    may warn you: click <strong>More info</strong>, then{" "}
                    <strong>Run anyway</strong>.
                  </>,
                  <>
                    Fermez Zen et lancez le fichier. Il n'est pas encore signé,
                    Windows peut donc vous avertir : cliquez sur{" "}
                    <strong>Informations complémentaires</strong>, puis sur{" "}
                    <strong>Exécuter quand même</strong>.
                  </>,
                )}
              </li>
              <li>
                {t(
                  "Pick the Zen version (Zen Browser or Zen Twilight), then the profile: the one Zen opens by default comes first.",
                  "Choisissez la version de Zen (Zen Browser ou Zen Twilight), puis le profil : celui que Zen ouvre par défaut vient en premier.",
                )}
              </li>
              <li>
                {t(
                  <>
                    Next, pick <strong>Zen Fluent</strong> or{" "}
                    <strong>Zen Fluent Enhanced</strong> (recommended). Enhanced
                    asks you to allow Sine to run scripts from outside its
                    store.
                  </>,
                  <>
                    Ensuite, choisissez <strong>Zen Fluent</strong> ou{" "}
                    <strong>Zen Fluent Enhanced</strong> (recommandé). Enhanced
                    demande d'autoriser Sine à exécuter des scripts venus
                    d'ailleurs que sa boutique.
                  </>,
                )}
              </li>
              <li>
                {t(
                  <>
                    Click <strong>Install</strong>, then{" "}
                    <strong>Open Zen</strong>.
                  </>,
                  <>
                    Cliquez sur <strong>Installer</strong>, puis sur{" "}
                    <strong>Ouvrir Zen</strong>.
                  </>,
                )}
              </li>
            </ol>
            <p className="docs-note">
              {t(
                "Windows 10 and 11. The window is in French when Windows is.",
                "Windows 10 et 11. La fenêtre est en français quand Windows l'est.",
              )}
            </p>

            <h2 id="what-it-does">{t("What it does", "Ce qu'il fait")}</h2>
            <ul className="docs-list">
              <li>
                {t(
                  "Installs Sine if it is missing: its bootloader in Zen's folder (asking for administrator rights only when the folder is protected) and its engine in the profile.",
                  "Installe Sine s'il manque : son chargeur dans le dossier de Zen (en demandant les droits d'administrateur seulement si le dossier est protégé) et son moteur dans le profil.",
                )}
              </li>
              <li>
                {t(
                  <>
                    Installs Zen Fluent, or Zen Fluent Enhanced, the way Sine
                    does, keeping your other mods. The previous list is saved as{" "}
                    <code>mods.json.zen-fluent-setup.bak</code>.
                  </>,
                  <>
                    Installe Zen Fluent, ou Zen Fluent Enhanced, comme Sine le
                    fait, en gardant vos autres mods. L'ancienne liste est
                    enregistrée sous <code>mods.json.zen-fluent-setup.bak</code>
                    .
                  </>,
                )}
              </li>
              <li>
                {t(
                  <>
                    Sets <code>svg.context-properties.content.enabled</code> for
                    the mod's icons and, only with Enhanced,{" "}
                    <code>sine.allow-unsafe-js</code>.
                  </>,
                  <>
                    Règle <code>svg.context-properties.content.enabled</code>{" "}
                    pour les icônes du mod et, seulement avec Enhanced,{" "}
                    <code>sine.allow-unsafe-js</code>.
                  </>,
                )}
              </li>
              <li>
                {t(
                  "Clears the profile's startup cache.",
                  "Vide le cache de démarrage du profil.",
                )}
              </li>
            </ul>
            <p>
              {t(
                <>
                  <a href={INSTALLER_DOCS_URL}>The installer's README</a> has
                  every detail.
                </>,
                <>
                  <a href={INSTALLER_DOCS_URL}>Le README de l'installateur</a>{" "}
                  donne tous les détails (en anglais).
                </>,
              )}
            </p>
          </>
        )}

        {tab === "command-line" && (
          <>
            <h2 id="run">
              {t("Run it without the window", "Le lancer sans fenêtre")}
            </h2>
            <p>
              {t(
                "The installer is also a PowerShell script (Windows PowerShell 5.1, in every Windows 10 and 11). Download it, then run this from its folder:",
                "L'installateur existe aussi en script PowerShell (Windows PowerShell 5.1, présent dans tout Windows 10 et 11). Téléchargez-le, puis lancez ceci depuis son dossier :",
              )}
            </p>
            <p>
              <a href={INSTALLER_SCRIPT_URL}>
                {t(
                  "Download ZenFluentSetup.ps1",
                  "Télécharger ZenFluentSetup.ps1",
                )}
              </a>
            </p>
            <CopyField
              value=".\ZenFluentSetup.ps1 -NoGui -Enhanced -AllowUnsafeJs"
              label={t("the install command", "la commande d'installation")}
            />
            <h2 id="parameters">{t("Parameters", "Paramètres")}</h2>
            <div className="table-wrap">
              <table className="docs-table">
                <thead>
                  <tr>
                    <th scope="col">{t("Parameter", "Paramètre")}</th>
                    <th scope="col">{t("Meaning", "Rôle")}</th>
                  </tr>
                </thead>
                <tbody>
                  {parameters.map(([name, en, fr]) => (
                    <tr key={name}>
                      <td>
                        <code>{name}</code>
                      </td>
                      <td>{t(en, fr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "sine" && (
          <>
            <h2 id="run">{t("Install with Sine", "Installer avec Sine")}</h2>
            <ol className="docs-steps">
              <li>
                {t(
                  <>
                    Install <a href={ZEN_URL}>Zen Browser</a>, then{" "}
                    <a href={SINE_URL}>Sine</a> (its installer is in Sine's
                    releases) and restart Zen.
                  </>,
                  <>
                    Installez <a href={ZEN_URL}>Zen Browser</a>, puis{" "}
                    <a href={SINE_URL}>Sine</a> (son installateur est dans les
                    versions de Sine) et redémarrez Zen.
                  </>,
                )}
              </li>
              <li>
                {t(
                  <>
                    Open Zen's settings › <strong>Sine Mods</strong>. Since Zen
                    1.25 they are a window of their own: go to{" "}
                    <strong>More Settings</strong> first. Install from GitHub:
                  </>,
                  <>
                    Ouvrez les paramètres de Zen › <strong>Sine Mods</strong>.
                    Depuis Zen 1.25, ils ont leur propre fenêtre : passez
                    d'abord par <strong>More Settings</strong>. Installez depuis
                    GitHub :
                  </>,
                )}
                <CopyField
                  value={REPO}
                  label={t("the Zen Fluent address", "l'adresse de Zen Fluent")}
                />
              </li>
              <li>
                {t(
                  <>
                    Click the gear on Zen Fluent's card and check{" "}
                    <strong>Allow the mod's icons</strong>, for the Fluent
                    icons.
                  </>,
                  <>
                    Cliquez sur l'engrenage de la carte de Zen Fluent et cochez{" "}
                    <strong>Allow the mod's icons</strong>, pour les icônes
                    Fluent.
                  </>,
                )}
              </li>
            </ol>
            <h2 id="enhanced">
              {t("Add Zen Fluent Enhanced", "Ajouter Zen Fluent Enhanced")}
            </h2>
            <ol className="docs-steps">
              <li>
                {t(
                  <>
                    First, in Sine's settings, check{" "}
                    <strong>
                      Enable installing JS from unofficial sources
                    </strong>
                    : Sine only runs the scripts of its own store otherwise.
                  </>,
                  <>
                    D'abord, dans les réglages de Sine, cochez{" "}
                    <strong>
                      Enable installing JS from unofficial sources
                    </strong>{" "}
                    : sinon, Sine n'exécute que les scripts de sa boutique.
                  </>,
                )}
              </li>
              <li>
                {t(
                  "Install it from GitHub, as above. It brings Zen Fluent with it:",
                  "Installez-le depuis GitHub, comme ci-dessus. Il installe Zen Fluent avec lui :",
                )}
                <CopyField value={ENHANCED_URL} label={enhancedLabel} />
              </li>
              <li>{t("Restart Zen.", "Redémarrez Zen.")}</li>
            </ol>
          </>
        )}
      </div>

      <h2 id="mica">{t("Mica on Windows 11", "Mica sous Windows 11")}</h2>
      <p>
        {t(
          <>
            Optional: without it, the window is a solid color. The see-through
            backdrop comes from <a href={MICA_URL}>Mica For Everyone</a>, a free
            app the installer does not add; Zen Fluent tints it.
          </>,
          <>
            Facultatif : sans lui, la fenêtre a une couleur unie. La
            transparence vient de <a href={MICA_URL}>Mica For Everyone</a>, une
            appli gratuite que l'installateur n'ajoute pas ; Zen Fluent la
            teinte.
          </>,
        )}
      </p>
      <ol className="docs-steps">
        <li>
          {t("Install Mica For Everyone.", "Installez Mica For Everyone.")}
        </li>
        <li>
          {t(
            <>
              <strong>Add rule</strong> › <strong>Process rule</strong>:{" "}
              <code>zen</code>.
            </>,
            <>
              <strong>Add rule</strong> › <strong>Process rule</strong> :{" "}
              <code>zen</code>.
            </>,
          )}
        </li>
        <li>
          {t(
            "Pick the same backdrop as in Zen Fluent: Mica, Tabbed (for Mica Alt) or Acrylic.",
            "Choisissez le même fond que dans Zen Fluent : Mica, Tabbed (pour Mica Alt) ou Acrylic.",
          )}
        </li>
        <li>
          {t(
            <>
              Windows Settings › Personalization › Colors: turn off{" "}
              <strong>
                Show accent color on title bars and window borders
              </strong>
              .
            </>,
            <>
              Paramètres de Windows › Personnalisation › Couleurs : désactivez
              l'affichage de la couleur d'accentuation sur les barres de titre
              et les bordures de fenêtre.
            </>,
          )}
        </li>
      </ol>

      <h2 id="linux">{t("Blur on Linux", "Flou sous Linux")}</h2>
      <p>
        {t(
          "Zen makes its window transparent, and your desktop blurs what is behind it.",
          "Zen rend sa fenêtre transparente, et votre bureau floute ce qui est derrière.",
        )}
      </p>
      <ol className="docs-steps">
        <li>
          {t(
            <>
              In <code>about:config</code>, set this preference to{" "}
              <code>true</code>, then restart Zen:
            </>,
            <>
              Dans <code>about:config</code>, mettez cette préférence sur{" "}
              <code>true</code>, puis redémarrez Zen :
            </>,
          )}
          <CopyField
            value="zen.widget.linux.transparency"
            label={t("the preference", "la préférence")}
          />
        </li>
        <li>
          {t("Turn on blur in your desktop:", "Activez le flou du bureau :")}
          <ul className="docs-list">
            <li>
              KDE Plasma{t(": ", " : ")}
              <a href="https://github.com/xarblu/kwin-effects-better-blur-dx">
                Better Blur DX
              </a>
              {t(", with ", ", avec ")}
              <code>zen</code>
              {t(" in its Force blur tab", " dans son onglet Force blur")}
            </li>
            <li>
              GNOME{t(": ", " : ")}
              <a href="https://github.com/aunetx/blur-my-shell">
                Blur my Shell
              </a>
              {t(", with ", ", avec ")}
              <code>zen</code>
              {t(" in its Applications tab", " dans son onglet Applications")}
            </li>
            <li>
              Hyprland{t(": ", " : ")}
              <code>{"decoration { blur { enabled = true } }"}</code>
            </li>
          </ul>
        </li>
      </ol>
      <p>
        {t(
          <>
            Without a compositor the background turns black: leave the
            preference at <code>false</code>, and Zen Fluent paints a solid
            color.{" "}
            <a href={docUrl("installation.md", lang)}>The installation guide</a>{" "}
            has every step, and an install without Sine.
          </>,
          <>
            Sans compositeur, le fond devient noir : laissez la préférence sur{" "}
            <code>false</code>, et Zen Fluent peint une couleur unie.{" "}
            <a href={docUrl("installation.md", lang)}>
              Le guide d'installation
            </a>{" "}
            donne chaque étape, et une installation sans Sine.
          </>,
        )}
      </p>

      <h2 id="updates">{t("Updates", "Mises à jour")}</h2>
      <p>
        {t(
          "Once installed, Sine offers each update of Zen Fluent and Zen Fluent Enhanced on its own. Both share one version.",
          "Une fois installés, Sine propose de lui-même chaque mise à jour de Zen Fluent et de Zen Fluent Enhanced. Les deux partagent une version.",
        )}
      </p>

      <h2 id="uninstall">{t("Uninstall", "Désinstaller")}</h2>
      <ul className="docs-list">
        <li>
          {t(
            <>
              On Windows, close Zen, run the installer again and click{" "}
              <strong>Uninstall Zen Fluent…</strong> on its first page. It asks
              whether to remove the settings and Sine too.
            </>,
            <>
              Sous Windows, fermez Zen, relancez l'installateur et cliquez sur{" "}
              <strong>Désinstaller Zen Fluent…</strong> sur sa première page. Il
              demande s'il faut aussi retirer les réglages et Sine.
            </>,
          )}
        </li>
        <li>
          {t(
            "Anywhere else, remove Zen Fluent Enhanced, then Zen Fluent, from Sine's list of mods, and restart Zen.",
            "Ailleurs, retirez Zen Fluent Enhanced, puis Zen Fluent, de la liste des mods de Sine, et redémarrez Zen.",
          )}
        </li>
      </ul>

      <DocsPager current="/docs/install" />
    </DocsPage>
  );
}
