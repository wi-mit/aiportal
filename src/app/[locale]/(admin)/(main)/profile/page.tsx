import DashboardPageHero from "@/components/common/dashboard-page-hero";
import AddressSection from "@/components/main/profile/address";
import DangerZone from "@/components/main/profile/danger";
import PersonalInformationSection from "@/components/main/profile/personal-information";
import ProfileHashScroll from "@/components/main/profile/profile-hash-scroll";
import SecuritySection from "@/components/main/profile/security/index";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export const metadata: Metadata = {
  title: "Profile | Tech National Hypercloud",
  description:
    "Manage your personal information, security settings, and preferences.",
};

export default async function Profile() {
  const tSidebar = await getTranslations("sidebar");
  const tCommon = await getTranslations("operations.common");

  return (
    <div className="pb-2">
      <ProfileHashScroll />
      <DashboardPageHero
        breadcrumbLabel={tCommon("breadcrumbLabel")}
        crumbs={[
          { label: tCommon("crumbs.home"), href: "/" },
          { label: tSidebar("items.userProfile") },
        ]}
        title={tSidebar("items.userProfile")}
      />
      <div className="rounded-md border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="space-y-6">
          <PersonalInformationSection />
          <AddressSection />
          <SecuritySection />
          <DangerZone />
        </div>
      </div>
    </div>
  );
}
