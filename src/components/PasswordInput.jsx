import { useState } from "react";

export default function PasswordInput({ label, placeholder, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-5 text-left">
      <label className="mb-2 block text-base text-[#1c1c1a]">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[60px] w-full rounded-[14px] border-2 border-transparent bg-field px-5 text-lg outline-none focus:border-brand"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label="toggle password"
          className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6b6b63" strokeWidth="1.8">
            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
