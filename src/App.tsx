import { useCallback, useState } from "react";
import { STUDIO_PROJECTS, type StudioProject } from "./data/studioData";
import { getAdjacentProjectIndex } from "./utils/gallery";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { BrandAndExpertise } from "./components/BrandAndExpertise";
import { ProjectGallery } from "./components/ProjectGallery";
import { ProjectModal } from "./components/ProjectModal";
import { AtelierAISuite } from "./components/AtelierAISuite";
import { type AtelierFinish } from "./components/SpatialAtelier3D";
import { ApproachAndJourney } from "./components/ApproachAndJourney";
import { ContactSection } from "./components/ContactSection";
import { Footer } from "./components/Footer";

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export default function App() {
  const [activeProject, setActiveProject] = useState<StudioProject | null>(
    null
  );
  const [atelierFinish, setAtelierFinish] = useState<AtelierFinish>("obsidian");
  const [atelierTab, setAtelierTab] = useState<
    "3d" | "concept" | "motion" | "soundscape" | "brief"
  >("3d");
  const [prefillProject, setPrefillProject] = useState<{
    propertyType: string;
    requirements: string;
  } | null>(null);

  const handleNavigateProject = useCallback(
    (direction: "prev" | "next") => {
      if (!activeProject) return;
      const idx = STUDIO_PROJECTS.findIndex((p) => p.id === activeProject.id);
      const nextIdx = getAdjacentProjectIndex(
        idx === -1 ? 0 : idx,
        STUDIO_PROJECTS.length,
        direction
      );
      if (nextIdx >= 0) {
        setActiveProject(STUDIO_PROJECTS[nextIdx]);
      }
    },
    [activeProject]
  );

  const handleInquireProject = useCallback((project: StudioProject) => {
    const typeMap: Record<StudioProject["category"], string> = {
      Residential: "Luxury Residence",
      Commercial: "Commercial & Corporate Interior",
      Penthouse: "Luxury Apartment & Penthouse",
      "Kitchen & Dining": "Premium Kitchen & Dining",
    };

    setPrefillProject({
      propertyType: typeMap[project.category],
      requirements: `Interested in a bespoke design direction inspired by ${project.title} (${project.location}), combining ${project.materialPalette.slice(0, 2).join(" and ")}.`,
    });
    setActiveProject(null);
    setTimeout(() => scrollToSection("contact"), 60);
  }, []);

  const handleOpenInAtelier = useCallback((project: StudioProject) => {
    setAtelierFinish(project.atelierPreset);
    setAtelierTab("3d");
    setActiveProject(null);
    setTimeout(() => scrollToSection("atelier"), 60);
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F5F2EC]">
      <Navbar onStartProject={() => scrollToSection("contact")} />

      <main>
        <HeroSection
          onDiscoverWork={() => scrollToSection("projects")}
          onStartProject={() => scrollToSection("contact")}
        />

        <BrandAndExpertise
          onExploreAtelier={() => {
            setAtelierTab("3d");
            scrollToSection("atelier");
          }}
        />

        <ProjectGallery onSelectProject={setActiveProject} />

        <AtelierAISuite
          finish={atelierFinish}
          onChangeFinish={setAtelierFinish}
          activeTab={atelierTab}
          onChangeTab={setAtelierTab}
        />

        <ApproachAndJourney
          onDiscussProject={() => scrollToSection("contact")}
        />

        <ContactSection prefillProject={prefillProject} />
      </main>

      <Footer />

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onNavigateProject={handleNavigateProject}
        onInquireProject={handleInquireProject}
        onOpenInAtelier={handleOpenInAtelier}
      />
    </div>
  );
}
