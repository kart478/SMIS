import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { WelcomeExperience } from "../components/welcome-experience";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <WelcomeExperience />
      <SiteFooter />
    </>
  );
}
