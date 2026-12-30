// Sample data until the API is ready. These are not real projects.
const projects = [
  {
    slug: "sample-school-football-turf",
    title: "School football turf",
    sector: "Schools and colleges",
    location: "Location to be added",
    image: "/images/photos/football-corner.webp",
    built: ["Levelled base with drainage", "Artificial turf with line marking", "Goal posts and nets"],
  },
  {
    slug: "sample-society-multi-sport-court",
    title: "Society multi-sport court",
    sector: "Societies, hotels and resorts",
    location: "Location to be added",
    image: "/images/photos/basketball-campus.webp",
    built: ["Acrylic court surface", "Lines for three sports", "Fencing and posts"],
  },
  {
    slug: "sample-park-playground",
    title: "Park playground",
    sector: "Municipal and community",
    location: "Location to be added",
    image: "/images/photos/playground-park-india.webp",
    built: ["Rubber safety surface", "Slides and swings", "Benches"],
  },
];

export async function getProjects() {
  return projects;
}

export async function getProject(slug: string) {
  return projects.find((project) => project.slug === slug) ?? null;
}
