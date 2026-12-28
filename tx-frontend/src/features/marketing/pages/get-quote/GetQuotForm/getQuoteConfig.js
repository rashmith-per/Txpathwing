export const COURSES = [
  "Python Full Stack with Gen AI",
  "Java Full Stack with Gen AI",
  "MERN Stack with Gen AI",
  "Data Analytics",
  "AI & Machine Learning",
  "QA Testing",
  "DevOps & AWS",
  "Other",
];

export const YEARS = ["2020", "2021", "2022", "2023","2024", "2025", "2026", "2027", "2028", "Other"];
export const MODES = ["Offline", "Online", "Hybrid"];

export const INITIAL = {
  full_name: "",
  mobile_number: "",
  email: "",
  college_name: "",
  graduation_year: "",
  interested_course: "",
  training_mode: "",
  preferred_demo_date: "",
  consent: false,
  website: "",
  source: "website",
  campaign: "",
  medium: "",
  ad_id: "",
  adset_id: "",
};

export const REQUIRED = {
  full_name: (value) => value.trim().length >= 2,
  mobile_number: (value) => /^[6-9]\d{9}$/.test(value),
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value),
  college_name: (value) => value.trim().length >= 2,
  graduation_year: Boolean,
  interested_course: Boolean,
  training_mode: Boolean,
};

export const LABELS = {
  full_name: "Full name",
  mobile_number: "Mobile number",
  email: "Email address",
  college_name: "College name",
  graduation_year: "Passout year",
  interested_course: "Interested course",
  training_mode: "Training mode",
};
