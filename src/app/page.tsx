import { profile } from "@/data/profile";
import { DescentStage } from "@/components/descent-stage";
import { InnerUniverse } from "@/components/inner-universe";
import { HomeCatalogue } from "@/components/home-catalogue";
import { SiteHeader } from "@/components/site-header";
import cursorStyles from "@/components/home-cursor.module.css";
import stageStyles from "@/components/descent-stage.module.css";

export default function HomePage() {
  const [firstName = profile.name, ...restName] = profile.name.split(" ");
  const lastName = restName.join(" ");

  return (
    <div
      className={`min-h-dvh flex flex-col relative bg-black ${cursorStyles.scope}`}
    >
      <SiteHeader currentPath="/" />

      <main id="main-content" className="flex-1 w-full">
        <DescentStage
          firstName={firstName}
          lastName={lastName}
          role={profile.role}
          targetSectionId="projects"
        />

        <div
          data-horizon-catalogue="true"
          className={stageStyles.catalogueOverlap}
        >
          <InnerUniverse>
            <HomeCatalogue />
          </InnerUniverse>
        </div>
      </main>
    </div>
  );
}
