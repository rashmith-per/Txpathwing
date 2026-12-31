import { REQUIRED, LABELS } from "./getQuoteConfig.js";


export function getTrackingData() {
  const params = new URLSearchParams(window.location.search);

  return {
    source:
      params.get("utm_source") ||
      params.get("source") ||
      "website",
    campaign:
      params.get("utm_campaign") ||
      params.get("campaign") ||
      "",
    medium: params.get("utm_medium") || "",
    ad_id: params.get("ad_id") || "",
    adset_id: params.get("adset_id") || "",
  };
}

export function getFormErrors(form) {
  const fieldErrors = Object.fromEntries(
    Object.entries(REQUIRED)
      .filter(([key, rule]) => !rule(form[key]))
      .map(([key]) => [key, `Please enter/select ${LABELS[key].toLowerCase()}.`]),
  );

  return form.consent
    ? fieldErrors
    : { ...fieldErrors, consent: "Please accept to continue." };
}

export { notConnected as submitEnquiry } from "../../../../../shared/offline.js";
