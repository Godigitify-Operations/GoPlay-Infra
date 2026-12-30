export const pageTitles = {
  home: "GoPlay Infra",
  about: "About",
  faq: "FAQ",
  privacy: "Privacy policy",
  terms: "Terms and conditions",
  photoCredits: "Photo credits",
  shippingReturns: "Shipping, cancellation and returns",
  products: "Products",
  product: "Product",
  productItem: "Product item",
  services: "Services",
  service: "Service",
  projects: "Projects",
  project: "Project",
  industries: "Industries",
  contact: "Contact",
  quote: "Get a quote",
  quoteSent: "Enquiry sent",
  search: "Search",
  shop: "Shop",
  shopCategory: "Shop category",
  shopItem: "Shop product",
  cart: "Cart",
  checkout: "Checkout",
  order: "Order",
  account: "My orders",
  orderDetail: "Order details",
  orderReturn: "Return request",
  addresses: "Addresses",
  profile: "Profile and password",
  login: "Log in",
  register: "Create an account",
  verifyEmail: "Verify your email",
  forgotPassword: "Forgot password",
  resetPassword: "Reset password",
} as const;

export const processCopy = {
  title: "How we work",
  steps: [
    { title: "Site visit", text: "We measure the space and check the ground." },
    { title: "Design and quote", text: "You get a layout and a written quote." },
    { title: "Supply", text: "Surface and equipment are prepared for your site." },
    { title: "Installation", text: "We build the base, lay the surface and fit the equipment." },
    { title: "Handover", text: "We show you how to look after the finished space." },
  ],
} as const;

export const ctaCopy = {
  title: "Have a space in mind?",
  text: "Tell us the size and the city. We will suggest what fits.",
  button: "Get a quote",
} as const;

export const homeCopy = {
  heroEyebrow: "Sports and play infrastructure",
  heroTitle: "Build spaces where every game begins.",
  heroText:
    "Turf, courts, playgrounds and gear. One team from design to handover.",
  heroExplore: "Explore products",
  heroProjects: "Our projects",
  sportsTitle: "Sports we build for",
  sportsText: "Pick a sport to see what we supply and install.",
  allProducts: "All products",
  servicesTitle: "Our services",
  allServices: "All services",
  industriesTitle: "Who we build for",
  shopTitle: "From the shop",
  visitShop: "Visit the shop",
} as const;

export const aboutCopy = {
  heroTitle: "We build the places people play in",
  heroText: "GoPlay Infra designs, supplies and installs sports and play spaces.",
  storyTitle: "What we do",
  story: [
    "A school can come to us for a cricket pitch, a play area and classroom benches, and deal with one team for all three.",
    "We start with the site, suggest a surface that suits the way it will be used, and stay with the job until handover.",
  ],
} as const;

export const industriesCopy = {
  heroTitle: "Built for the people who will use it",
  heroText: "A school, a stadium and a housing society need different things from the same court.",
  servicesLabel: "Services that fit",
  quote: "Get a quote",
} as const;

export const faqCopy = {
  title: "Frequently asked questions",
  text: "Can't find yours? Contact us and we will help.",
  groups: [
    {
      title: "Planning and quotes",
      items: [
        {
          question: "What do you need to give me a quote?",
          answer: "The city, the rough size and what you want to play. Photos of the site help.",
        },
        {
          question: "Why are product prices not shown?",
          answer: "Most products depend on the size of your site and its base, so we quote each one.",
        },
      ],
    },
    {
      title: "Installation",
      items: [
        {
          question: "Do you prepare the base too?",
          answer: "Yes. We can do the full job, or only supply and lay the surface.",
        },
      ],
    },
    {
      title: "Shop orders",
      items: [
        {
          question: "What can I buy online?",
          answer: "T-shirts and trophies. Everything else is on quote.",
        },
        {
          question: "Do I need an account to buy?",
          answer: "You can browse freely. Log in to add items to the cart and pay.",
        },
      ],
    },
  ],
} as const;

export const policyCopy = {
  pending: "The full text of this policy will be added here.",
} as const;

export const contactCopy = {
  text: "Call, write or ask us to visit your site.",
  phone: "Phone",
  email: "Email",
  office: "Office",
  hours: "Working hours",
} as const;

export const searchCopy = {
  text: "Find a product or service.",
  label: "Search products and services",
  empty: "Nothing found. Try another word.",
} as const;

export const projectsCopy = {
  text: "Courts, grounds and play areas we have built.",
  sample: "Sample",
  factsTitle: "Project facts",
  sector: "Sector",
  location: "Location",
  builtTitle: "What we built",
  relatedTitle: "More projects",
} as const;

export const notFoundCopy = {
  title: "Page not found",
  text: "The page has moved or never existed.",
  action: "Go to home",
} as const;
