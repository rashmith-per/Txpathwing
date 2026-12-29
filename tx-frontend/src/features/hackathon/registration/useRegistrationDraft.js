/** Saves each step to the server, and keeps the form through a refresh or the browser's back button. */
import { useEffect, useState } from "react";
import { useAuth } from "../../../shared/authContext.jsx";
import { createRegistration, submitRegistration, updateRegistration } from "./registrationApi.js";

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
  id: null,
};

const restore = (key) => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(key)) };
  } catch {
    return EMPTY;
  }
};

/** What one step writes; `type` is only the participant type, sent with every step. */
const stepBody = (data, step) => ({
  participant_type: data.participantType,
  ...(step !== "type" && { [step]: data[step] }),
});

const allAnswers = ({ participantType, ...sections }) => ({ participant_type: participantType, ...sections });

export function useRegistrationDraft() {
  const key = `${KEY}:${useAuth().user.id}`;
  const [draft, setDraft] = useState(() => restore(key));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    sessionStorage.setItem(key, JSON.stringify(draft));
  }, [key, draft]);

  const patch = (changes) => setDraft((prev) => ({ ...prev, ...changes }));

  /** Creates the row the first time, and updates that same row ever after. */
  const write = async (body) => {
    if (draft.id) {
      try {
        await updateRegistration(draft.id, body);
        return draft.id;
      } catch (error) {
        if (error.status !== 404) throw error;
      }
    }
    const { id } = await createRegistration({ ...allAnswers(draft.data), ...body });
    patch({ id });
    return id;
  };

  const attempt = async (work) => {
    setSaving(true);
    setSaveError("");
    try {
      await work();
    } catch (error) {
      // Already submitted elsewhere: the next save starts a new registration.
      if (error.status === 409) patch({ id: null, savedSteps: [] });
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const saveStep = (step, onSaved) =>
    attempt(async () => {
      await write(stepBody(draft.data, step));
      setDraft((prev) => ({ ...prev, savedSteps: [...new Set([...prev.savedSteps, step])] }));
      onSaved();
    });

  const submit = (onSubmitted) =>
    attempt(async () => {
      const id = await write(allAnswers(draft.data));
      const { registration_id: registrationId } = await submitRegistration(id);
      onSubmitted(registrationId);
    });

  const reset = () => setDraft(EMPTY);

  return { ...draft, patch, setDraft, reset, saving, saveError, saveStep, submit };
}
