export type ProjectCategory =
  | "All"
  | "Residential"
  | "Commercial"
  | "Penthouse"
  | "Kitchen & Dining";

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
  /** CSS object-position to keep crop strictly inside the interior photograph frame */
  objectPosition?: string;
}

export interface StudioProject {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, "All">;
  isSignature: boolean;
  location: string;
  areaSqFt: number;
  year: string;
  shortDescription: string;
  fullDescription: string;
  designConcept: string;
  materialPalette: string[];
  lightingStrategy: string;
  spatialHighlights: string[];
  atelierPreset: "obsidian" | "travertine" | "slate";
  images: ProjectImage[];
}

export interface ExpertiseItem {
  number: string;
  title: string;
  description: string;
}

export interface JourneyStep {
  number: string;
  title: string;
  description: string;
}

export const PHOTO_ASSETS = {
  obsidianLounge:
    "/assets/aistudio/Screenshot_2026-12-04-17-29-23-873_com.openai.chatgpt_e0d36286.jpg",
  walnutDoubleHeight:
    "/assets/aistudio/Screenshot_2026-12-04-17-28-09-395_com.openai.chatgpt_40a34831.jpg",
  travertineKitchen:
    "/assets/aistudio/Screenshot_2026-12-04-17-28-25-760_com.openai.chatgpt_82652a02.jpg",
  crystalSalon:
    "/assets/aistudio/Screenshot_2026-12-04-17-29-16-578_com.openai.chatgpt_5e637432.jpg",
  goldenMarbleLounge:
    "/assets/aistudio/Screenshot_2026-12-04-17-29-27-561_com.openai.chatgpt_dd46fc97.jpg",
  cognacFireplace:
    "/assets/aistudio/Screenshot_2026-12-04-17-28-20-167_com.openai.chatgpt_707c6001.jpg",
  brassGridSuite:
    "/assets/aistudio/Screenshot_2026-12-04-17-28-05-303_com.openai.chatgpt_74af6b8b.jpg",
} as const;

export const EXPERTISE_ITEMS: ExpertiseItem[] = [
  {
    number: "01",
    title: "Luxury Residential Design",
    description:
      "Bespoke residential interiors that combine architectural sophistication with everyday comfort.",
  },
  {
    number: "02",
    title: "Commercial & Corporate Interiors",
    description:
      "Professional environments designed to inspire productivity and create a lasting impression.",
  },
  {
    number: "03",
    title: "Luxury Apartment & Penthouse Design",
    description:
      "Contemporary spaces featuring statement finishes, refined lighting and premium detailing.",
  },
  {
    number: "04",
    title: "Premium Kitchen & Dining",
    description:
      "Functional yet visually striking kitchens and dining environments.",
  },
  {
    number: "05",
    title: "Architectural Interior Styling",
    description:
      "Carefully selected furniture, materials, textures and decorative elements.",
  },
  {
    number: "06",
    title: "Renovation & Transformation",
    description:
      "Reimagining existing spaces with contemporary concepts and modern functionality.",
  },
];

export const DESIGN_APPROACH_PILLARS: string[] = [
  "Contemporary architectural concepts",
  "Innovative material combinations",
  "Bespoke design elements",
  "Intelligent lighting solutions",
  "Functional space planning",
  "Detailed design execution",
];

export const PROJECT_JOURNEY_STEPS: JourneyStep[] = [
  {
    number: "01",
    title: "Consultation",
    description: "Understanding your vision and requirements.",
  },
  {
    number: "02",
    title: "Design Strategy",
    description: "Creating a concept tailored to your space.",
  },
  {
    number: "03",
    title: "Design Development",
    description: "Refining layouts, finishes and specifications.",
  },
  {
    number: "04",
    title: "Project Coordination",
    description: "Supporting the agreed implementation process.",
  },
];

export const STUDIO_PROJECTS: StudioProject[] = [
  {
    id: "obsidian-penthouse",
    index: "01",
    title: "The Obsidian Penthouse",
    category: "Penthouse",
    isSignature: true,
    location: "Mayfair, London",
    areaSqFt: 5400,
    year: "2026",
    shortDescription:
      "A bold residential concept combining dark stone, warm wood and architectural lighting.",
    fullDescription:
      "Conceived as a serene sanctuary above the city skyline, The Obsidian Penthouse balances monolithic matte charcoal cabinetry, bookmatched Nero Marquina stone, and low-slung quilted velvet seating into an uninterrupted architectural horizon.",
    designConcept:
      "Rather than dividing the penthouse into conventional rooms, the floor plan unfolds as a continuous gallery spine. Warm linear LED cove illumination washes across matte plaster and recessed walnut vitrines, softening the visual weight of dark basalt surfaces while framing panoramic daylight.",
    materialPalette: [
      "Honed Nero Marquina & Basalt Stone",
      "Matte Charcoal Lacquer Millwork",
      "Smoked European Oak",
      "Charcoal Tufted Wool Velvet",
    ],
    lightingStrategy:
      "2700K architectural perimeter coves paired with micro-baffled recessed ceiling tracks and warm vitrine backlighting.",
    spatialHighlights: [
      "6.4m monolithic stone island & culinary bar",
      "Concealed backlit display joinery",
      "Acoustic wool ceiling & custom modular lounge",
    ],
    atelierPreset: "obsidian",
    images: [
      {
        src: PHOTO_ASSETS.obsidianLounge,
        alt: "The Obsidian Penthouse dark stone lounge and recessed warm-lit kitchen millwork",
        caption: "Primary living salon & concealed culinary gallery",
        objectPosition: "50% 53%",
      },
      {
        src: PHOTO_ASSETS.cognacFireplace,
        alt: "Honed black veined marble hearth wall with alabaster disc pendants",
        caption: "Hearth lounge featuring sculpted alabaster disc luminaires",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.crystalSalon,
        alt: "Evening formal sitting area with obsidian marble feature wall and crystal chandelier",
        caption: "Evening reception suite with fluted dark paneling",
        objectPosition: "50% 50%",
      },
    ],
  },
  {
    id: "golden-residence",
    index: "02",
    title: "The Golden Residence",
    category: "Residential",
    isSignature: true,
    location: "Belgravia, London",
    areaSqFt: 6850,
    year: "2026",
    shortDescription:
      "An elegant home concept with premium textures, sculptural furniture and refined metallic detailing.",
    fullDescription:
      "The Golden Residence pairs dramatic high-contrast marble architecture with supple ivory tufted upholstery and brushed champagne brass inlays. Every surface is calibrated to catch shifting natural light from dawn through evening entertaining.",
    designConcept:
      "Inspired by sculptural chiaroscuro, the residence juxtaposes deeply veined black-and-gold marble columns against luminous cream boucle seating and finely proportioned metallic joinery. The result feels both monumental and effortlessly welcoming.",
    materialPalette: [
      "Nero Portoro Vein Marble",
      "Brushed Champagne Brass Trim",
      "Ivory Channel-Tufted Boucle",
      "Hand-Knotted Silk & Wool Rug",
    ],
    lightingStrategy:
      "Layered crystal and brass chandeliers balanced by wall-mounted sculptural sconces and recessed warm perimeter soffits.",
    spatialHighlights: [
      "Full-height marble hearth & brass lattice backdrop",
      "Bespoke curved 8-seat ceremonial lounge",
      "Double-layered floor-to-ceiling silk drapery",
    ],
    atelierPreset: "travertine",
    images: [
      {
        src: PHOTO_ASSETS.goldenMarbleLounge,
        alt: "The Golden Residence cream tufted sectional against black-and-gold marble wall",
        caption: "Grand living pavilion with Nero Portoro marble backdrop",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.brassGridSuite,
        alt: "Geometric brass wall grid framing cream lounge armchairs and black marble table",
        caption: "Drawing room with bespoke brass architectural grid",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.travertineKitchen,
        alt: "Curved travertine island with golden orb pendant fixtures",
        caption: "Sculptural travertine kitchen & breakfast bar",
        objectPosition: "50% 50%",
      },
    ],
  },
  {
    id: "executive-suite",
    index: "03",
    title: "The Executive Suite",
    category: "Commercial",
    isSignature: true,
    location: "Zurich, Switzerland",
    areaSqFt: 4200,
    year: "2025",
    shortDescription:
      "A sophisticated workspace concept balancing contemporary design and professional functionality.",
    fullDescription:
      "Designed for a private family office and advisory headquarters, The Executive Suite replaces sterile corporate partitions with bespoke walnut architectural shelving, mezzanine steel glazing, and museum-grade acoustic upholstery.",
    designConcept:
      "The design treats executive decision-making as an intimate residential experience. A double-height walnut library anchors the central briefing lounge, while steel-framed acoustic glazing admits crisp alpine daylight across the formal conference dining zone.",
    materialPalette: [
      "Quarter-Sawn American Walnut",
      "Blackened Architectural Steel",
      "Saddle Leather & Chalk Boucle",
      "Honed Grey Pietra Limestone",
    ],
    lightingStrategy:
      "Sculptural floating ribbon luminaires over the briefing table paired with integrated warm shelf illumination.",
    spatialHighlights: [
      "Double-height bespoke walnut library & rolling ladder",
      "Mezzanine executive observation gallery",
      "Acoustic boardroom dining & private lounge",
    ],
    atelierPreset: "slate",
    images: [
      {
        src: PHOTO_ASSETS.walnutDoubleHeight,
        alt: "Double-height walnut wall joinery, white lounge sofa, and architectural dining table",
        caption: "Central executive salon & double-height walnut archive",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.brassGridSuite,
        alt: "Private client reception room with brass paneling and curved armchairs",
        caption: "Private client reception & partner lounge",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.obsidianLounge,
        alt: "Executive hospitality bar and dark stone lounge",
        caption: "After-hours hospitality lounge & espresso bar",
        objectPosition: "50% 53%",
      },
    ],
  },
  {
    id: "travertine-culinary-pavilion",
    index: "04",
    title: "The Travertine Culinary Pavilion",
    category: "Kitchen & Dining",
    isSignature: false,
    location: "Milan, Italy",
    areaSqFt: 2900,
    year: "2026",
    shortDescription:
      "Monolithic curved limestone island paired with smoked walnut paneling and suspended glass orbs.",
    fullDescription:
      "A celebration of tactile culinary architecture, centered around a sweeping radius-edged vein-cut travertine island that flows seamlessly into an open-plan dining conservatory.",
    designConcept:
      "Every hard edge was softened through gentle architectural radii—from the bullnose travertine waterfall curve to the hand-blown amber glass pendant cluster—creating an intuitive social anchor between cooking and formal dining.",
    materialPalette: [
      "Vein-Cut Roman Travertine",
      "Vertical Smoked Walnut Veneer",
      "Hand-Blown Amber Glass",
      "Brushed Champagne Bronze",
    ],
    lightingStrategy:
      "Clustered blown-glass orb pendants at staggered heights paired with concealed linear under-shelf task illumination.",
    spatialHighlights: [
      "Single-slab curved travertine waterfall island",
      "Flush floor-to-ceiling climate wine vitrine",
      "Seamless open-plan conservatory transition",
    ],
    atelierPreset: "travertine",
    images: [
      {
        src: PHOTO_ASSETS.travertineKitchen,
        alt: "Curved white travertine island with amber orb pendants and walnut wine cabinetry",
        caption: "Sculpted travertine island & glass-encased wine cellar",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.walnutDoubleHeight,
        alt: "Adjoining walnut dining room with tailored leather chairs",
        caption: "Adjoining walnut dining space",
        objectPosition: "50% 50%",
      },
    ],
  },
  {
    id: "amber-hearth-loft",
    index: "05",
    title: "The Amber Hearth Loft",
    category: "Penthouse",
    isSignature: false,
    location: "Tribeca, New York",
    areaSqFt: 4800,
    year: "2025",
    shortDescription:
      "Full-height veined marble fireplace wall balanced with saddle leather seating and alabaster pendants.",
    fullDescription:
      "Set behind monumental steel-mullion glazing overlooking downtown Manhattan, The Amber Hearth Loft anchors industrial volume with rich cognac aniline leather, a linear ribbon hearth, and suspended stone disc lights.",
    designConcept:
      "To counter the crisp verticality of 5-meter curtain walls, the design introduces warm organic horizontal planes—a low cognac sectional, floating alabaster light discs, and a horizontal flame line inset into dark marble.",
    materialPalette: [
      "Full-Grain Cognac Saddle Leather",
      "Black Sahara Noir Marble",
      "Carved Spanish Alabaster Discs",
      "Anodized Gunmetal Mullions",
    ],
    lightingStrategy:
      "Suspended backlit alabaster discs cast a warm diffused glow that mirrors the linear gas hearth below.",
    spatialHighlights: [
      "5.2m Sahara Noir stone chimney breast",
      "Custom modular saddle leather lounging island",
      "Seamless indoor-to-terrace horizon glazing",
    ],
    atelierPreset: "obsidian",
    images: [
      {
        src: PHOTO_ASSETS.cognacFireplace,
        alt: "Cognac leather sectional facing a linear hearth set in dark veined marble",
        caption: "Hearth lounge & suspended alabaster disc installation",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.obsidianLounge,
        alt: "Adjacent charcoal culinary bar and lounge",
        caption: "Evening entertaining bar",
        objectPosition: "50% 53%",
      },
    ],
  },
  {
    id: "nocturne-salon",
    index: "06",
    title: "The Nocturne Salon",
    category: "Residential",
    isSignature: false,
    location: "Paris, France",
    areaSqFt: 3650,
    year: "2025",
    shortDescription:
      "Haussmann proportions reimagined in chevron-fluted charcoal oak, bookmatched onyx, and crystal.",
    fullDescription:
      "Nestled inside a historic Parisian stone facade, The Nocturne Salon honors classical cornice geometry while transforming walls into dramatic chevron-carved charcoal millwork and mirror-matched black marble.",
    designConcept:
      "Heritage mouldings are retained in monochromatic slate charcoal, allowing a monumental organic crystal chandelier and glowing bookmatched stone veins to take center stage without visual noise.",
    materialPalette: [
      "Chevron-Milled Charcoal Oak",
      "Bookmatched Noir Saint-Laurent Marble",
      "Hand-Strung Artisan Crystal",
      "Deep Slate Wool Boucle",
    ],
    lightingStrategy:
      "Bespoke branching crystal canopy suspended above low-profile seating, supplemented by directional brass picture spots.",
    spatialHighlights: [
      "Heritage Parisian casement fenestration",
      "Custom sculpted low-back charcoal sofas",
      "Bookmatched backlit marble media monolith",
    ],
    atelierPreset: "slate",
    images: [
      {
        src: PHOTO_ASSETS.crystalSalon,
        alt: "Dark charcoal salon with crystal branch chandelier and chevron wood paneling",
        caption: "Main salon with sculptural crystal luminaire",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.brassGridSuite,
        alt: "Formal drawing room with warm cove ceiling lighting",
        caption: "Adjoining formal reception room",
        objectPosition: "50% 50%",
      },
    ],
  },
  {
    id: "atelier-boardroom-gallery",
    index: "07",
    title: "The Brass Grid Atelier",
    category: "Commercial",
    isSignature: false,
    location: "Dubai, UAE",
    areaSqFt: 3900,
    year: "2026",
    shortDescription:
      "Private client gallery combining architectural brass framing, polished black marble, and bespoke seating.",
    fullDescription:
      "Created as an ultra-private client presentation gallery for bespoke developments, this space orchestrates rhythmic brass wall framing, reflective stone flooring, and sculptural ivory lounge chairs.",
    designConcept:
      "Precision architectural grid lines in satin brass establish calm proportion and rhythm across dark marble walls, framing conversations inside a luminous oasis of cream textiles and warm recessed cove lighting.",
    materialPalette: [
      "Satin Architectural Brass Profiles",
      "Polished Nero Marquina Flooring",
      "Ivory Velvet & Boucle Upholstery",
      "Sculpted Cast Bronze Accent Tables",
    ],
    lightingStrategy:
      "Dual-step recessed warm ceiling coves paired with vertical linear wash along the brass wall framing.",
    spatialHighlights: [
      "Floor-to-ceiling precision brass & stone grid",
      "Bespoke monolithic marble & brass center table",
      "Acoustic double-curtain daylight modulation",
    ],
    atelierPreset: "travertine",
    images: [
      {
        src: PHOTO_ASSETS.brassGridSuite,
        alt: "Private gallery lounge with geometric brass wall framing and cream armchairs",
        caption: "Private client presentation salon",
        objectPosition: "50% 50%",
      },
      {
        src: PHOTO_ASSETS.goldenMarbleLounge,
        alt: "Grand reception lounge with black and gold veined stone",
        caption: "VIP reception pavilion",
        objectPosition: "50% 50%",
      },
    ],
  },
];

export const GALLERY_CATEGORIES: ProjectCategory[] = [
  "All",
  "Residential",
  "Commercial",
  "Penthouse",
  "Kitchen & Dining",
];
