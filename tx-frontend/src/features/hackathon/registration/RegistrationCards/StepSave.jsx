import React, { createContext, useContext } from "react";

export const StepSaveContext = createContext({ saved: false, saving: false, error: "" });

/** The forward button of a step: "Update" once that step has been saved. */
export default function NextButton({ onClick, label = "Save & Continue", disabled = false }) {
  const { saved, saving, error } = useContext(StepSaveContext);
  const text = saved ? "Update & Continue" : label;

  return (
    <>
      {error && <span className="errorText" role="alert">\u26a0\ufe0f {error}</span>}
      <button type="button" className="button primary" disabled={disabled || saving} onClick={onClick}>
        {saving ? "Saving..." : `${text} \u2192`}
      </button>
    </>
  );
}
