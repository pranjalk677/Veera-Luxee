import type { ProjectCategory, StudioProject } from "../data/studioData";

export interface ConsultationFormValues {
  name: string;
  email: string;
  phone: string;
  location: string;
  propertyType: string;
  requirements: string;
  budgetRange: string;
}

export type ConsultationFormErrors = Partial<
  Record<keyof ConsultationFormValues, string>
>;

export function filterProjects(
  projects: StudioProject[],
  category: ProjectCategory,
  searchQuery = ""
): StudioProject[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory =
      category === "All" || project.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      project.title,
      project.category,
      project.location,
      project.shortDescription,
      project.designConcept,
      ...project.materialPalette,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function getCategoryCounts(
  projects: StudioProject[],
  categories: ProjectCategory[]
): Record<ProjectCategory, number> {
  const counts = {} as Record<ProjectCategory, number>;
  for (const cat of categories) {
    counts[cat] =
      cat === "All"
        ? projects.length
        : projects.filter((p) => p.category === cat).length;
  }
  return counts;
}

export function getAdjacentProjectIndex(
  currentIndex: number,
  total: number,
  direction: "prev" | "next"
): number {
  if (total <= 0) return -1;
  if (direction === "next") {
    return (currentIndex + 1) % total;
  }
  return (currentIndex - 1 + total) % total;
}

export function validateConsultationForm(
  values: ConsultationFormValues
): ConsultationFormErrors {
  const errors: ConsultationFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }
  const email = values.email.trim();
  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const digits = values.phone.replace(/\D/g, "");
  if (!values.phone.trim()) {
    errors.phone = "Please provide a contact number.";
  } else if (digits.length < 7) {
    errors.phone = "Please provide a valid contact number (at least 7 digits).";
  }

  if (!values.location.trim()) {
    errors.location = "Please specify your project location.";
  }

  if (!values.propertyType.trim()) {
    errors.propertyType = "Please select a property type.";
  }

  if (!values.requirements.trim() || values.requirements.trim().length < 10) {
    errors.requirements =
      "Please share a brief overview of your project requirements (at least 10 characters).";
  }

  if (!values.budgetRange.trim()) {
    errors.budgetRange = "Please select an estimated budget range.";
  }

  return errors;
}
