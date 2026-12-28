"use client"

import * as React from "react"
import { Bell, Palette, RotateCcw, Shield, User } from "lucide-react"

import { cn } from "@/lib/utils"

import { GlassBadge } from "../glass-badge"
import { GlassButton } from "../glass-button"
import {
  GlassCard,
  GlassCardAction,
  GlassCardContent,
  GlassCardDescription,
  GlassCardHeader,
  GlassCardTitle,
} from "../glass-card"
import { GlassInput, GlassLabel, GlassTextarea } from "../glass-input"
import {
  GlassSelect,
  GlassSelectContent,
  GlassSelectItem,
  GlassSelectTrigger,
  GlassSelectValue,
} from "../glass-select"
import { GlassSwitch } from "../glass-switch"
import {
  GlassTabs,
  GlassTabsContent,
  GlassTabsList,
  GlassTabsTrigger,
} from "../glass-tabs"

export type GlassSettingsSection =
  | "profile"
  | "appearance"
  | "notifications"
  | "security"

export type GlassSettingsTone = "dark" | "light" | "surface"

export type GlassSettingsValues = {
  displayName: string
  workspaceHandle: string
  bio: string
  timezone: string
  surfacePreset: string
  density: string
  liveRefraction: boolean
  reducedMotionFallback: boolean
  digestCadence: string
  releaseAlerts: boolean
  securityAdvisories: boolean
  shortcutHints: boolean
  sessionTimeout: string
  trustedDeviceLabel: string
  passkeyPreferred: boolean
  hardwareKeyRequired: boolean
}

export type GlassSettingsShellProps = {
  tone?: GlassSettingsTone
  defaultSection?: GlassSettingsSection
  defaultValues?: Partial<GlassSettingsValues>
  onSave?: (values: GlassSettingsValues) => void
  onReset?: (values: GlassSettingsValues) => void
  container?: HTMLElement | null
  className?: string
}

export const DEFAULT_GLASS_SETTINGS_VALUES: GlassSettingsValues = {
  displayName: "Alex Rivera",
  workspaceHandle: "twelveux-studio",
  bio: "Building refractive Tailwind v4 interfaces with accessible defaults.",
  timezone: "utc",
  surfacePreset: "surface",
  density: "comfortable",
  liveRefraction: true,
  reducedMotionFallback: false,
  digestCadence: "daily",
  releaseAlerts: true,
  securityAdvisories: true,
  shortcutHints: true,
  sessionTimeout: "4h",
  trustedDeviceLabel: "Studio Workstation",
  passkeyPreferred: true,
  hardwareKeyRequired: false,
}

const SECTION_META: Record<
  GlassSettingsSection,
  { label: string; title: string; description: string }
> = {
  profile: {
    label: "Profile",
    title: "Profile & Workspace Identity",
    description:
      "Update your local display identity, workspace handle, and preferred timezone.",
  },
  appearance: {
    label: "Appearance",
    title: "Appearance & Surface Optics",
    description:
      "Tune refractive presets, spacing density, and motion accessibility preferences.",
  },
  notifications: {
    label: "Notifications",
    title: "Notification Preferences",
    description:
      "Choose how release summaries, advisories, and keyboard hints are surfaced.",
  },
  security: {
    label: "Security",
    title: "Session & Device Security",
    description:
      "Manage idle session timeouts, passkey preference, and trusted local device labels.",
  },
}

const DESCRIPTION_TONE_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "text-white/90",
  light: "text-slate-700",
  surface: "text-muted-foreground",
}

const MUTED_TONE_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "text-white/80",
  light: "text-slate-700",
  surface: "text-muted-foreground",
}

const ERROR_TONE_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "text-rose-200",
  light: "text-rose-700",
  surface: "text-destructive",
}

const ROW_SURFACE_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "border-white/20 bg-white/6",
  light: "border-slate-900/20 bg-slate-900/5",
  surface: "border-border bg-background/70",
}

const FOOTER_BAR_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "border-white/25 bg-black/72 text-white",
  light: "border-slate-900/25 bg-white/92 text-slate-900",
  surface: "border-border bg-card/96 text-card-foreground",
}

const RESET_BUTTON_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "border-white/40 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white",
  light:
    "border-slate-900/45 bg-slate-900/6 text-slate-900 hover:bg-slate-900/14 focus-visible:outline-slate-900",
  surface:
    "border-input bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:outline-ring",
}

function valuesEqual(a: GlassSettingsValues, b: GlassSettingsValues): boolean {
  return (
    a.displayName === b.displayName &&
    a.workspaceHandle === b.workspaceHandle &&
    a.bio === b.bio &&
    a.timezone === b.timezone &&
    a.surfacePreset === b.surfacePreset &&
    a.density === b.density &&
    a.liveRefraction === b.liveRefraction &&
    a.reducedMotionFallback === b.reducedMotionFallback &&
    a.digestCadence === b.digestCadence &&
    a.releaseAlerts === b.releaseAlerts &&
    a.securityAdvisories === b.securityAdvisories &&
    a.shortcutHints === b.shortcutHints &&
    a.sessionTimeout === b.sessionTimeout &&
    a.trustedDeviceLabel === b.trustedDeviceLabel &&
    a.passkeyPreferred === b.passkeyPreferred &&
    a.hardwareKeyRequired === b.hardwareKeyRequired
  )
}

export function GlassSettingsShell({
  tone = "dark",
  defaultSection = "profile",
  defaultValues,
  onSave,
  onReset,
  container,
  className,
}: GlassSettingsShellProps) {
  const baseId = React.useId()
  const initialValues = React.useMemo<GlassSettingsValues>(
    () => ({
      ...DEFAULT_GLASS_SETTINGS_VALUES,
      ...defaultValues,
    }),
    [defaultValues]
  )

  const [activeSection, setActiveSection] =
    React.useState<GlassSettingsSection>(defaultSection)
  const [values, setValues] = React.useState<GlassSettingsValues>(initialValues)
  const [savedSnapshot, setSavedSnapshot] =
    React.useState<GlassSettingsValues>(initialValues)
  const [displayNameError, setDisplayNameError] = React.useState<string | null>(
    null
  )
  const [statusMessage, setStatusMessage] = React.useState("")
  const [saveCount, setSaveCount] = React.useState(0)

  const displayNameInputRef = React.useRef<HTMLInputElement>(null)
  const pendingFocusDisplayNameRef = React.useRef(false)

  const setDisplayNameInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      displayNameInputRef.current = node
      if (node && pendingFocusDisplayNameRef.current) {
        pendingFocusDisplayNameRef.current = false
        node.focus()
      }
    },
    []
  )

  const isDirty = !valuesEqual(values, savedSnapshot)
  const meta = SECTION_META[activeSection]
  const surfaceFieldBorder = tone === "surface" ? "border-input" : undefined
  const tabTriggerClass = cn(
    "min-h-11",
    tone === "surface" && "text-card-foreground"
  )

  React.useEffect(() => {
    if (
      activeSection === "profile" &&
      pendingFocusDisplayNameRef.current &&
      displayNameInputRef.current
    ) {
      pendingFocusDisplayNameRef.current = false
      displayNameInputRef.current.focus()
    }
  }, [activeSection])

  const updateField = <K extends keyof GlassSettingsValues>(
    key: K,
    next: GlassSettingsValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: next }))
    if (key === "displayName" && displayNameError && String(next).trim()) {
      setDisplayNameError(null)
    }
  }

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()
    const trimmedName = values.displayName.trim()
    if (!trimmedName) {
      setDisplayNameError("Enter a display name before saving preferences.")
      if (activeSection !== "profile") {
        pendingFocusDisplayNameRef.current = true
        setActiveSection("profile")
      } else {
        displayNameInputRef.current?.focus()
      }
      return
    }

    setDisplayNameError(null)
    const normalized: GlassSettingsValues = {
      ...values,
      displayName: trimmedName,
      workspaceHandle: values.workspaceHandle.trim(),
      bio: values.bio.trim(),
      trustedDeviceLabel: values.trustedDeviceLabel.trim(),
    }
    setValues(normalized)
    setSavedSnapshot(normalized)
    onSave?.(normalized)
    const nextSaveCount = saveCount + 1
    setSaveCount(nextSaveCount)
    setStatusMessage(
      nextSaveCount === 1
        ? `Saved settings for ${trimmedName}.`
        : `Saved settings for ${trimmedName} (save #${nextSaveCount}).`
    )
  }

  const handleReset = () => {
    setValues(initialValues)
    setSavedSnapshot(initialValues)
    setDisplayNameError(null)
    onReset?.(initialValues)
    const nextSaveCount = saveCount + 1
    setSaveCount(nextSaveCount)
    setStatusMessage(`Restored default settings (action #${nextSaveCount}).`)
  }

  const displayNameId = `${baseId}-display-name`
  const displayNameErrorId = `${baseId}-display-name-error`
  const handleId = `${baseId}-workspace-handle`
  const timezoneId = `${baseId}-timezone`
  const bioId = `${baseId}-bio`
  const presetId = `${baseId}-surface-preset`
  const densityId = `${baseId}-density`
  const refractionId = `${baseId}-live-refraction`
  const motionId = `${baseId}-reduced-motion`
  const cadenceId = `${baseId}-digest-cadence`
  const releasesId = `${baseId}-release-alerts`
  const advisoriesId = `${baseId}-security-advisories`
  const hintsId = `${baseId}-shortcut-hints`
  const timeoutId = `${baseId}-session-timeout`
  const deviceId = `${baseId}-trusted-device`
  const passkeyId = `${baseId}-passkey-preferred`
  const hardwareKeyId = `${baseId}-hardware-key`

  return (
    <section
      data-slot="glass-settings-shell"
      data-tone={tone}
      aria-label="Workspace settings"
      className={cn("grid min-w-0 max-w-full grid-cols-1 gap-4", className)}
    >
      <GlassTabs
        value={activeSection}
        onValueChange={(next) => setActiveSection(next as GlassSettingsSection)}
        tone={tone}
        className="min-w-0 max-w-full gap-4"
      >
        <GlassTabsList
          aria-label="Settings sections"
          className={cn("max-w-full", tone === "surface" && "bg-card/96")}
        >
          <GlassTabsTrigger value="profile" className={tabTriggerClass}>
            <User className="size-4" aria-hidden="true" />
            <span>Profile</span>
          </GlassTabsTrigger>
          <GlassTabsTrigger value="appearance" className={tabTriggerClass}>
            <Palette className="size-4" aria-hidden="true" />
            <span>Appearance</span>
          </GlassTabsTrigger>
          <GlassTabsTrigger value="notifications" className={tabTriggerClass}>
            <Bell className="size-4" aria-hidden="true" />
            <span>Notifications</span>
          </GlassTabsTrigger>
          <GlassTabsTrigger value="security" className={tabTriggerClass}>
            <Shield className="size-4" aria-hidden="true" />
            <span>Security</span>
          </GlassTabsTrigger>
        </GlassTabsList>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex min-w-0 max-w-full flex-1 flex-col gap-4"
        >
          <GlassCard
            tone={tone}
            className="min-w-0 max-w-full"
            contentClassName={cn(
              "min-h-[53.5rem] min-w-0 sm:min-h-[29.5rem]",
              tone === "dark" && "bg-black/72 text-white",
              tone === "light" && "bg-white/92 text-slate-900",
              tone === "surface" && "bg-card/96 text-card-foreground"
            )}
          >
            <GlassCardHeader className="min-h-[7.2rem] min-w-0 sm:min-h-[3.6rem]">
              <GlassCardTitle as="h3">{meta.title}</GlassCardTitle>
              <GlassCardAction>
                <GlassBadge
                  staged
                  variant={isDirty ? "warning" : "success"}
                  size="sm"
                  dot
                >
                  {isDirty ? "Unsaved changes" : "Saved"}
                </GlassBadge>
              </GlassCardAction>
              <GlassCardDescription className={DESCRIPTION_TONE_CLASSES[tone]}>
                {meta.description}
              </GlassCardDescription>
            </GlassCardHeader>

            <GlassCardContent className="min-w-0">
              <GlassTabsContent
                value="profile"
                className="grid min-w-0 grid-cols-1 gap-3"
              >
                <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor={displayNameId} tone={tone}>
                      Display name
                    </GlassLabel>
                    <GlassInput
                      ref={setDisplayNameInputRef}
                      id={displayNameId}
                      name="displayName"
                      staged
                      tone={tone}
                      glassClassName={
                        displayNameError ? undefined : surfaceFieldBorder
                      }
                      required
                      value={values.displayName}
                      aria-invalid={displayNameError ? true : undefined}
                      aria-describedby={
                        displayNameError ? displayNameErrorId : undefined
                      }
                      placeholder="Alex Rivera"
                      onChange={(event) =>
                        updateField("displayName", event.target.value)
                      }
                    />
                    <div className="min-h-5">
                      {displayNameError ? (
                        <p
                          id={displayNameErrorId}
                          role="alert"
                          className={cn(
                            "font-sans text-[12px] font-medium leading-snug",
                            ERROR_TONE_CLASSES[tone]
                          )}
                        >
                          {displayNameError}
                        </p>
                      ) : (
                        <p
                          className={cn(
                            "font-mono text-[11px] leading-snug",
                            MUTED_TONE_CLASSES[tone]
                          )}
                        >
                          Shown on local workspace headers
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor={handleId} tone={tone}>
                      Workspace handle
                    </GlassLabel>
                    <GlassInput
                      id={handleId}
                      name="workspaceHandle"
                      staged
                      tone={tone}
                      glassClassName={surfaceFieldBorder}
                      value={values.workspaceHandle}
                      placeholder="twelveux-studio"
                      onChange={(event) =>
                        updateField("workspaceHandle", event.target.value)
                      }
                    />
                    <div className="min-h-5">
                      <p
                        className={cn(
                          "font-mono text-[11px] leading-snug",
                          MUTED_TONE_CLASSES[tone]
                        )}
                      >
                        Lowercase slug identifier
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-1.5">
                  <GlassLabel htmlFor={timezoneId} tone={tone}>
                    Preferred timezone
                  </GlassLabel>
                  <GlassSelect
                    name="timezone"
                    value={values.timezone}
                    onValueChange={(next) => updateField("timezone", next)}
                    tone={tone}
                    staged
                  >
                    <GlassSelectTrigger id={timezoneId} glassClassName={surfaceFieldBorder}>
                      <GlassSelectValue placeholder="Choose timezone" />
                    </GlassSelectTrigger>
                    <GlassSelectContent tone={tone} container={container}>
                      <GlassSelectItem value="utc">
                        UTC (Coordinated Universal Time)
                      </GlassSelectItem>
                      <GlassSelectItem value="america-new-york">
                        America / New York (ET)
                      </GlassSelectItem>
                      <GlassSelectItem value="europe-london">
                        Europe / London (GMT)
                      </GlassSelectItem>
                      <GlassSelectItem value="asia-tokyo">
                        Asia / Tokyo (JST)
                      </GlassSelectItem>
                    </GlassSelectContent>
                  </GlassSelect>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-1.5">
                  <GlassLabel htmlFor={bioId} tone={tone}>
                    Workspace bio
                  </GlassLabel>
                  <GlassTextarea
                    id={bioId}
                    name="bio"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    rows={2}
                    value={values.bio}
                    placeholder="Describe your interface defaults..."
                    onChange={(event) => updateField("bio", event.target.value)}
                  />
                </div>
              </GlassTabsContent>

              <GlassTabsContent
                value="appearance"
                className="grid min-w-0 grid-cols-1 gap-3"
              >
                <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor={presetId} tone={tone}>
                      Default glass tone
                    </GlassLabel>
                    <GlassSelect
                      name="surfacePreset"
                      value={values.surfacePreset}
                      onValueChange={(next) =>
                        updateField("surfacePreset", next)
                      }
                      tone={tone}
                      staged
                    >
                      <GlassSelectTrigger id={presetId} glassClassName={surfaceFieldBorder}>
                        <GlassSelectValue placeholder="Choose tone" />
                      </GlassSelectTrigger>
                      <GlassSelectContent tone={tone} container={container}>
                        <GlassSelectItem value="surface">
                          Theme-aware surface
                        </GlassSelectItem>
                        <GlassSelectItem value="dark">
                          Dark scrim (over photography)
                        </GlassSelectItem>
                        <GlassSelectItem value="light">
                          Light frost (high-key)
                        </GlassSelectItem>
                      </GlassSelectContent>
                    </GlassSelect>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor={densityId} tone={tone}>
                      Interface density
                    </GlassLabel>
                    <GlassSelect
                      name="density"
                      value={values.density}
                      onValueChange={(next) => updateField("density", next)}
                      tone={tone}
                      staged
                    >
                      <GlassSelectTrigger id={densityId} glassClassName={surfaceFieldBorder}>
                        <GlassSelectValue placeholder="Choose density" />
                      </GlassSelectTrigger>
                      <GlassSelectContent tone={tone} container={container}>
                        <GlassSelectItem value="comfortable">
                          Comfortable (44px touch targets)
                        </GlassSelectItem>
                        <GlassSelectItem value="compact">
                          Compact (dense desktop tables)
                        </GlassSelectItem>
                      </GlassSelectContent>
                    </GlassSelect>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={refractionId} tone={tone}>
                      Live WebGL refraction
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      {values.liveRefraction
                        ? "Shader active when WebGL2 is available"
                        : "Frosted CSS backdrop fallback"}
                    </p>
                  </div>
                  <GlassSwitch
                    id={refractionId}
                    name="liveRefraction"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.liveRefraction}
                    onCheckedChange={(checked) =>
                      updateField("liveRefraction", checked)
                    }
                  />
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={motionId} tone={tone}>
                      Reduced-motion static highlights
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      Disable pointer-tracked specular motion
                    </p>
                  </div>
                  <GlassSwitch
                    id={motionId}
                    name="reducedMotionFallback"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.reducedMotionFallback}
                    onCheckedChange={(checked) =>
                      updateField("reducedMotionFallback", checked)
                    }
                  />
                </div>
              </GlassTabsContent>

              <GlassTabsContent
                value="notifications"
                className="grid min-w-0 grid-cols-1 gap-3"
              >
                <div className="grid min-w-0 grid-cols-1 gap-1.5">
                  <GlassLabel htmlFor={cadenceId} tone={tone}>
                    Activity digest cadence
                  </GlassLabel>
                  <GlassSelect
                    name="digestCadence"
                    value={values.digestCadence}
                    onValueChange={(next) => updateField("digestCadence", next)}
                    tone={tone}
                    staged
                  >
                    <GlassSelectTrigger id={cadenceId} glassClassName={surfaceFieldBorder}>
                      <GlassSelectValue placeholder="Choose cadence" />
                    </GlassSelectTrigger>
                    <GlassSelectContent tone={tone} container={container}>
                      <GlassSelectItem value="instant">
                        Instant in-app notifications
                      </GlassSelectItem>
                      <GlassSelectItem value="daily">
                        Daily workspace summary
                      </GlassSelectItem>
                      <GlassSelectItem value="weekly">
                        Weekly release recap
                      </GlassSelectItem>
                    </GlassSelectContent>
                  </GlassSelect>
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={releasesId} tone={tone}>
                      Registry release notes
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      Highlight new primitives and starter blocks
                    </p>
                  </div>
                  <GlassSwitch
                    id={releasesId}
                    name="releaseAlerts"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.releaseAlerts}
                    onCheckedChange={(checked) =>
                      updateField("releaseAlerts", checked)
                    }
                  />
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={advisoriesId} tone={tone}>
                      Security advisories
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      Surface critical dependency notices immediately
                    </p>
                  </div>
                  <GlassSwitch
                    id={advisoriesId}
                    name="securityAdvisories"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.securityAdvisories}
                    onCheckedChange={(checked) =>
                      updateField("securityAdvisories", checked)
                    }
                  />
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={hintsId} tone={tone}>
                      Keyboard shortcut hints
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      Display keycap hints on command triggers
                    </p>
                  </div>
                  <GlassSwitch
                    id={hintsId}
                    name="shortcutHints"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.shortcutHints}
                    onCheckedChange={(checked) =>
                      updateField("shortcutHints", checked)
                    }
                  />
                </div>
              </GlassTabsContent>

              <GlassTabsContent
                value="security"
                className="grid min-w-0 grid-cols-1 gap-3"
              >
                <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor={timeoutId} tone={tone}>
                      Idle session timeout
                    </GlassLabel>
                    <GlassSelect
                      name="sessionTimeout"
                      value={values.sessionTimeout}
                      onValueChange={(next) =>
                        updateField("sessionTimeout", next)
                      }
                      tone={tone}
                      staged
                    >
                      <GlassSelectTrigger id={timeoutId} glassClassName={surfaceFieldBorder}>
                        <GlassSelectValue placeholder="Choose timeout" />
                      </GlassSelectTrigger>
                      <GlassSelectContent tone={tone} container={container}>
                        <GlassSelectItem value="30m">
                          30 minutes of inactivity
                        </GlassSelectItem>
                        <GlassSelectItem value="4h">
                          4 hours of inactivity
                        </GlassSelectItem>
                        <GlassSelectItem value="24h">
                          24 hours of inactivity
                        </GlassSelectItem>
                      </GlassSelectContent>
                    </GlassSelect>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor={deviceId} tone={tone}>
                      Trusted device label
                    </GlassLabel>
                    <GlassInput
                      id={deviceId}
                      name="trustedDeviceLabel"
                      staged
                      tone={tone}
                      glassClassName={surfaceFieldBorder}
                      value={values.trustedDeviceLabel}
                      placeholder="Studio Workstation"
                      onChange={(event) =>
                        updateField("trustedDeviceLabel", event.target.value)
                      }
                    />
                  </div>
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={passkeyId} tone={tone}>
                      Prefer passkey verification
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      Prompt biometric or platform authenticator first
                    </p>
                  </div>
                  <GlassSwitch
                    id={passkeyId}
                    name="passkeyPreferred"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.passkeyPreferred}
                    onCheckedChange={(checked) =>
                      updateField("passkeyPreferred", checked)
                    }
                  />
                </div>

                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                    ROW_SURFACE_CLASSES[tone]
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <GlassLabel htmlFor={hardwareKeyId} tone={tone}>
                      Require hardware security key
                    </GlassLabel>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[11px]",
                        MUTED_TONE_CLASSES[tone]
                      )}
                    >
                      Enforce FIDO2 key check when adding devices
                    </p>
                  </div>
                  <GlassSwitch
                    id={hardwareKeyId}
                    name="hardwareKeyRequired"
                    staged
                    tone={tone}
                    glassClassName={surfaceFieldBorder}
                    checked={values.hardwareKeyRequired}
                    onCheckedChange={(checked) =>
                      updateField("hardwareKeyRequired", checked)
                    }
                  />
                </div>
              </GlassTabsContent>
            </GlassCardContent>
          </GlassCard>

          {/* Sibling action bar outside GlassCard so GlassButton never nests inside Glass */}
          <div
            data-slot="glass-settings-footer"
            className={cn(
              "flex min-w-0 flex-col gap-3 rounded-2xl border px-4 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between",
              FOOTER_BAR_CLASSES[tone]
            )}
          >
            <p
              className={cn(
                "min-w-0 font-mono text-[11px] leading-relaxed",
                MUTED_TONE_CLASSES[tone]
              )}
            >
              {isDirty
                ? "Local edits pending · client-only starter block"
                : `Synced locally for ${savedSnapshot.displayName} · 0 nested WebGL`}
            </p>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={handleReset}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 py-2 font-sans text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none forced-colors:border-[ButtonText]",
                  RESET_BUTTON_CLASSES[tone]
                )}
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset defaults</span>
              </button>
              <GlassButton
                type="submit"
                variant="primary"
                size="lg"
                radius="full"
              >
                Save settings
              </GlassButton>
            </div>
          </div>
        </form>
      </GlassTabs>

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {statusMessage}
      </p>
    </section>
  )
}
