export default function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`h-[60px] w-full cursor-pointer rounded-xl bg-brand text-lg font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
