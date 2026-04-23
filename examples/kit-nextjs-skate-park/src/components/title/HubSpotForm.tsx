"use client";

import { useEffect, useId } from "react";

type HubSpotFormCreateOptions = {
  region: string;
  portalId: string;
  formId: string;
  target: string;
  onFormSubmit?: (form: unknown) => void;
  onFormSubmitted?: (form: unknown) => void;
};

declare global {
  interface Window {
    hbspt?: {
      forms?: {
        create: (options: HubSpotFormCreateOptions) => void;
      };
    };
  }
}

/** Must match your HubSpot portal (Marketing → Forms → embed). */
const HUBSPOT_REGION = "na1";
const HUBSPOT_PORTAL_ID =
  process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID ?? "51352805";
const HUBSPOT_FORM_ID =
  process.env.NEXT_PUBLIC_HUBSPOT_FORM_ID ??
  "44b5f1f1-8d71-4417-8e0e-9b0f6a26c042";

function injectHubSpotForm(targetSelector: string) {
  const tryCreate = (): boolean => {
    if (!window.hbspt?.forms?.create) {
      return false;
    }
    window.hbspt.forms.create({
      region: HUBSPOT_REGION,
      portalId: HUBSPOT_PORTAL_ID,
      formId: HUBSPOT_FORM_ID,
      target: targetSelector,
      onFormSubmit: (form: unknown) => {
        console.log("Form submitted:", form);
      },
      onFormSubmitted: (form: unknown) => {
        console.log("Form successfully submitted:", form);
      },
    });
    return true;
  };

  if (tryCreate()) {
    return;
  }

  let script = document.getElementById("hubspot-script") as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.src = "https://js.hsforms.net/forms/v2.js";
    script.id = "hubspot-script";
    script.async = true;
    document.body.appendChild(script);
    script.addEventListener("load", scheduleRetry);
  } else {
    scheduleRetry();
  }

  function scheduleRetry() {
    let attempts = 0;
    const maxAttempts = 80;
    const t = window.setInterval(() => {
      attempts += 1;
      if (tryCreate() || attempts >= maxAttempts) {
        window.clearInterval(t);
      }
    }, 100);
  }
}

type HubSpotFormProps = {
  /** Sitecore rendering id — keeps a stable, unique DOM id per placeholder instance. */
  instanceKey?: string;
};

export function HubSpotForm({ instanceKey }: HubSpotFormProps) {
  const reactId = useId().replace(/:/g, "");
  const safeKey = (instanceKey ?? reactId).replace(/[^a-zA-Z0-9_-]/g, "-");
  const containerDomId = `hubspot-form-${safeKey}`;

  useEffect(() => {
    injectHubSpotForm(`#${CSS.escape(containerDomId)}`);
  }, [containerDomId]);

  return (
    <div
      id={containerDomId}
      className="hubspot-form-embed mt-6 min-h-[200px] w-full"
      data-component="hubspot-form"
    />
  );
}
