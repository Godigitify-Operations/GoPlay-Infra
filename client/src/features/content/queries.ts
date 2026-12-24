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

export type ContactDetails = Awaited<ReturnType<typeof getContactDetails>>;
