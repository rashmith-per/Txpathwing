/** Keeps the form through a refresh or the browser's back button. Nothing is sent anywhere yet. */
import { useEffect, useState } from "react";
import { NOT_CONNECTED } from "../../../shared/offline.js";

const KEY = "tx_hackathon_draft";

const EMPTY = {
  data: {
    participantType: "",
    lead: {},
    members: [{}],
    student: {},
    technology: { skills: [] },
    challenge: {},
    idea: {},
    experience: {},
    institution: {},
    declaration: {},
  },
  currentStep: 0,
  savedSteps: [],
};

const restore = (key) => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(key)) };
  } catch {
    return EMPTY;
  }
};

export function useRegistrationDraft() {
  const [draft, setDraft] = useState(() => restore(KEY));
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  }, [draft]);

  const patch = (changes) => setDraft((prev) => ({ ...prev, ...changes }));

  const saveStep = (step, onSaved) => {
    setDraft((prev) => ({ ...prev, savedSteps: [...new Set([...prev.savedSteps, step])] }));
    onSaved();
  };

  const submit = () => setSaveError(NOT_CONNECTED);

  const reset = () => setDraft(EMPTY);

  return { ...draft, patch, setDraft, reset, saving: false, saveError, saveStep, submit };
}
