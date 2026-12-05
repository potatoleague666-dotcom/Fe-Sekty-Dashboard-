import Background from "../Background/Background";
import logo from "../../assets/logo.png";

export default function AuthCard({ title, subtitle, icon, children }) {
  return (
    <Background>
      <img src={logo} alt="Fe Sekty" className="mb-5 w-80 max-w-[80%]" />
      <div className="w-full max-w-[560px] rounded-3xl border border-[#ece8de] bg-card px-6 py-10 text-center sm:px-11">
        {icon}
        <h1 className="text-4xl font-semibold text-brand-dark">{title}</h1>
        {subtitle && <p className="mt-1.5 mb-7 text-lg leading-snug text-muted">{subtitle}</p>}
        {children}
      </div>
    </Background>
  );
}
