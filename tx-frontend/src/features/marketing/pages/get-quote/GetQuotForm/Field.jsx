import { LABELS } from "./getQuoteConfig.js";

export default function Field({
  name,
  value,
  onChange,
  error,
  children,
  ...inputProps
}) {
  return (
    <div className={`gq-field gq-field-${name}${error ? " bad" : ""}`}>
      <label htmlFor={name}>
        {LABELS[name]} <em>*</em>
      </label>

      {children || (
        <input
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          {...inputProps}
        />
      )}

      {error && (
        <span
          className="gq-msg"
          id={`${name}-error`}
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
}
