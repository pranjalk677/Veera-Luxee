import test from "node:test";
import assert from "node:assert/strict";
import { GALLERY_CATEGORIES, STUDIO_PROJECTS } from "../data/studioData";
import {
  filterProjects,
  getAdjacentProjectIndex,
  getCategoryCounts,
  validateConsultationForm,
} from "./gallery";

test("filterProjects returns all projects for 'All' category", () => {
  const result = filterProjects(STUDIO_PROJECTS, "All");
  assert.equal(result.length, STUDIO_PROJECTS.length);
});

test("filterProjects narrows results by Residential and Commercial categories", () => {
  const residential = filterProjects(STUDIO_PROJECTS, "Residential");
  assert.ok(residential.length >= 2);
  assert.ok(residential.every((p) => p.category === "Residential"));

  const commercial = filterProjects(STUDIO_PROJECTS, "Commercial");
  assert.ok(commercial.length >= 2);
  assert.ok(commercial.every((p) => p.category === "Commercial"));
});

test("filterProjects matches search queries across title, location, and materials", () => {
  const byLocation = filterProjects(STUDIO_PROJECTS, "All", "Zurich");
  assert.equal(byLocation.length, 1);
  assert.equal(byLocation[0].id, "executive-suite");

  const byMaterial = filterProjects(STUDIO_PROJECTS, "All", "Travertine");
  assert.equal(byMaterial.length, 1);
  assert.equal(byMaterial[0].id, "travertine-culinary-pavilion");
});

test("getCategoryCounts totals match individual category counts", () => {
  const counts = getCategoryCounts(STUDIO_PROJECTS, GALLERY_CATEGORIES);
  assert.equal(counts.All, STUDIO_PROJECTS.length);
  const sum =
    counts.Residential +
    counts.Commercial +
    counts.Penthouse +
    counts["Kitchen & Dining"];
  assert.equal(sum, STUDIO_PROJECTS.length);
});

test("getAdjacentProjectIndex wraps seamlessly in both directions", () => {
  assert.equal(getAdjacentProjectIndex(0, 7, "prev"), 6);
  assert.equal(getAdjacentProjectIndex(6, 7, "next"), 0);
  assert.equal(getAdjacentProjectIndex(2, 7, "next"), 3);
  assert.equal(getAdjacentProjectIndex(0, 0, "next"), -1);
});

test("validateConsultationForm flags missing or invalid fields and accepts complete submissions", () => {
  const emptyErrors = validateConsultationForm({
    name: "",
    email: "not-an-email",
    phone: "123",
    location: "",
    propertyType: "",
    requirements: "Short",
    budgetRange: "",
  });

  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.location);
  assert.ok(emptyErrors.propertyType);
  assert.ok(emptyErrors.requirements);
  assert.ok(emptyErrors.budgetRange);

  const validErrors = validateConsultationForm({
    name: "Elena Vance",
    email: "elena@vancecapital.co.uk",
    phone: "+44 20 7946 0921",
    location: "Knightsbridge, London",
    propertyType: "Penthouse",
    requirements:
      "Full interior architecture and bespoke joinery for a 4,500 sq ft duplex penthouse.",
    budgetRange: "$500k – $1M",
  });

  assert.deepEqual(validErrors, {});
});
