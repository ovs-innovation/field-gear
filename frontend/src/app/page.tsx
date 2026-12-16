import React from "react";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { HomepageView } from "@/sections/HomepageView";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await safeServerApiGet<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sectionMap: Record<string, any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    eliteCollaborations: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    teamKittingPartners: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    technicalPartners: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    weDeliverCategories: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    testimonials: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    factoryImages: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    leagueActionImages: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    featuredProducts: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sports: any[];
  }>("/api/public/homepage", {
    sectionMap: {},
    eliteCollaborations: [],
    teamKittingPartners: [],
    technicalPartners: [],
    weDeliverCategories: [],
    testimonials: [],
    factoryImages: [],
    leagueActionImages: [],
    featuredProducts: [],
    sports: [],
  });

  return (
    <StorefrontLayout>
      <HomepageView
        sectionMap={data.sectionMap}
        eliteCollaborations={data.eliteCollaborations}
        teamKittingPartners={data.teamKittingPartners}
        technicalPartners={data.technicalPartners}
        weDeliverCategories={data.weDeliverCategories}
        testimonials={data.testimonials}
        factoryImages={data.factoryImages}
        leagueActionImages={data.leagueActionImages}
        featuredProducts={data.featuredProducts}
        sports={data.sports}
      />
    </StorefrontLayout>
  );
}
