// Country list for the lead forms.
//
// Scoped deliberately: this is not an ISO 3166 dump. It is the set of markets
// ASAP actually quotes into — the civil aviation, MRO, and allied-defense
// countries that appear in the order book — plus "Other", which routes to a
// specialist rather than dead-ending someone in Reykjavík.
//
// A six-country list (what the contact form shipped with) reads as broken on a
// page that claims global reach; a 250-country list is a scroll marathon on a
// custom listbox. This is the middle.
//
// United States leads because it is the modal answer and the default value;
// everything after it is alphabetical, and "Other" is pinned last.

export const countries = [
  "United States",
  "Argentina",
  "Australia",
  "Austria",
  "Belgium",
  "Brazil",
  "Canada",
  "Chile",
  "China",
  "Colombia",
  "Czech Republic",
  "Denmark",
  "Egypt",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "Hong Kong SAR",
  "Hungary",
  "India",
  "Indonesia",
  "Ireland",
  "Israel",
  "Italy",
  "Japan",
  "Jordan",
  "Kuwait",
  "Malaysia",
  "Mexico",
  "Morocco",
  "Netherlands",
  "New Zealand",
  "Nigeria",
  "Norway",
  "Oman",
  "Panama",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Saudi Arabia",
  "Singapore",
  "South Africa",
  "South Korea",
  "Spain",
  "Sweden",
  "Switzerland",
  "Taiwan",
  "Thailand",
  "Turkey",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "Vietnam",
  "Other",
];

export const defaultCountry = "United States";
