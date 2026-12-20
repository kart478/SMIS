import type { Metadata } from "next";
import { LoginExperience } from "../../components/login-experience";

export const metadata: Metadata = {
  title: "Log in",
  description: "Preview the SMIS school workspace sign-in experience.",
};

export default function LoginPage() {
  return <LoginExperience />;
}
