import { useRef } from "react";

export default function OtpInput({ length = 4, value, onChange }) {
  const refs = useRef([]);
  const digits = value.padEnd(length, " ").split("");

  const handleChange = (i, v) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const arr = [...digits];
    arr[i] = d || " ";
    onChange(arr.join("").trimEnd());
    if (d && i < length - 1) refs.current[i + 1].focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i].trim() && i > 0) refs.current[i - 1].focus();
  };

  return (
    <div
      className="mx-auto mb-2 grid w-full max-w-[330px] gap-2 sm:gap-3.5"
      style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
    >
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          inputMode="numeric"
          maxLength={1}
          value={d.trim()}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="h-14 w-full min-w-0 rounded-[14px] border-2 border-transparent bg-field text-center text-2xl outline-none focus:border-brand sm:h-[78px] sm:text-3xl"
        />
      ))}
    </div>
  );
}