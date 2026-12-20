import type { Metadata } from "next";
import { OnboardingExperience } from "../../components/onboarding-experience";

export const metadata: Metadata = {
  title: "A guided introduction",
  description: "Explore the SMIS experience in a short interactive tour.",
};

export default function OnboardingPage() {
  return <OnboardingExperience />;
}
