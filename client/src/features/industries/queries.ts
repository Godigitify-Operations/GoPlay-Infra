// Sample data until the API is ready.
const industries = [
  {
    slug: "schools",
    name: "Schools and colleges",
    need: "Safe surfaces, low upkeep and one space that works for many classes.",
    image: "/images/photos/playground-park-india.webp",
    services: [
      { slug: "artificial-turf", name: "Artificial turf" },
      { slug: "school-furniture", name: "School furniture" },
    ],
  },
  {
    slug: "academies",
    name: "Academies, clubs and stadiums",
    need: "True bounce, clear lines and equipment that stands up to daily coaching.",
    image: "/images/photos/football-stand.webp",
    services: [
      { slug: "court-systems", name: "Court systems" },
      { slug: "nets-cages-poles", name: "Nets, cages and poles" },
    ],
  },
  {
    slug: "societies",
    name: "Societies, hotels and resorts",
    need: "A good-looking shared space that children and adults both use.",
    image: "/images/photos/tennis-towers.webp",
    services: [
      { slug: "pu-and-acrylic", name: "PU and acrylic flooring" },
      { slug: "slides-swings-seesaws", name: "Slides, swings and seesaws" },
    ],
  },
  {
    slug: "municipal",
    name: "Municipal and community",
    need: "Strong equipment, open access and simple repairs.",
    image: "/images/photos/rubber-tiles-gym.webp",
    services: [
      { slug: "outdoor-gym", name: "Outdoor gym equipment" },
      { slug: "epdm-and-rubber", name: "EPDM and rubber flooring" },
    ],
  },
  {
    slug: "homes",
    name: "Homes, basements and corporate",
    need: "Compact courts and soft floors that fit indoors.",
    image: "/images/photos/pickleball-indoor.webp",
    services: [
      { slug: "flex-life-tiles", name: "Flex Life tiles" },
      { slug: "indoor-soft-play", name: "Indoor soft play" },
    ],
  },
];

export async function getIndustries() {
  return industries;
}
