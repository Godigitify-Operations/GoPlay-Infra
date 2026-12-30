import { routes } from "@/config/routes";

// Sample data until the API is ready.
export async function getContactDetails() {
  return {
    phone: "+91 98765 43210",
    email: "team@goplayinfra.com",
    siteVisit: "Free site visit across India",
    address: "Office address will be added soon",
    hours: "Working hours will be added soon",
  };
}

// Stock photos (CC0). Replace with photos of GoPlay projects.
export async function getMenuPromos() {
  return {
    products: {
      badge: "New",
      title: "Multi-sport courts that fit any campus",
      button: "See court products",
      href: routes.public.product("multi-sports"),
      image: "/images/photos/basketball-colour.webp",
    },
    services: {
      title: "Playgrounds for schools, parks and societies",
      button: "See playgrounds",
      href: routes.public.service("outdoor-playground"),
      image: "/images/photos/playground-yellow.webp",
    },
  };
}

export type ContactDetails = Awaited<ReturnType<typeof getContactDetails>>;
