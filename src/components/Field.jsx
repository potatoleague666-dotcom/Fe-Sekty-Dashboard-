import { useState } from "react";

export default function Field({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  isPassword = false,
  error = "",
}) {
  const [visible, setVisible] = useState(false);

  const inputType = isPassword && visible ? "text" : type;
  const errorId = `${id}-error`;

  return (
    <div className="group">
      <label className="label" htmlFor={id}>
        {label}
      </label>

      <div
        className={`field ${isPassword ? "has-toggle" : ""} ${error ? "is-invalid" : ""}`}
      >
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          required
        />

        {isPassword && (
          <button
            type="button"
            className={`toggle ${visible ? "is-visible" : ""}`}
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
          >
            <svg
              viewBox="0 0 22 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M1 8s3.8-6.5 10-6.5S21 8 21 8s-3.8 6.5-10 6.5S1 8 1 8z" />
              <circle cx="11" cy="8" r="2.8" />
              <line className="slash" x1="3" y1="15" x2="19" y2="1" />
            </svg>
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}