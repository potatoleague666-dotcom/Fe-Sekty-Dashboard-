import { useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard/AuthCard";
import Button from "../components/Button";

export default function PasswordChanged() {
  const navigate = useNavigate();
  return (
    <AuthCard
      title="Password Changed!"
      subtitle="Your password has been updated successfully. You can now sign in with your new password."
      icon={
        <div className="mx-auto mb-6 grid h-[92px] w-[92px] place-items-center rounded-full bg-mint">
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#124739" strokeWidth="2">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>
      }
    >
      <Button onClick={() => navigate("/signin")}>Back to Sign In</Button>
    </AuthCard>
  );
}