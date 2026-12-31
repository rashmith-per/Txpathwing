import { lazy } from "react";

export const InstitutionDashboard = lazy(() =>
  import("../features/institution/InstitutionDashboard.jsx")
);
export const PortalInstitutionDashboard = lazy(() =>
  import("../features/institution/PortalInstitutionDashboard/PortalInstitutionDashboard")
);
export const PortalOrganizationDashboard = lazy(() =>
  import("../features/institution/PortalOrganizationDashboard/PortalOrganizationDashboard")
);
export const PortalCompanyDashboard = lazy(() =>
  import("../features/institution/PortalCompanyDashboard/PortalCompanyDashboard")
);
export const RegistrationForm = lazy(() =>
  import("../features/hackathon/registration/RegistrationForm")
);
export const FAQ = lazy(() =>
  import("../features/marketing/components/FAQ/FAQ")
);
export const Pricing = lazy(() =>
  import("../features/marketing/components/Pricing/Pricing")
);
export const About = lazy(() =>
  import("../features/marketing/pages/About/About")
);
export const Blog = lazy(() =>
  import("../features/marketing/pages/Blog/Blog")
);
export const Cart = lazy(() =>
  import("../features/marketing/pages/Cart/Cart")
);
export const Careers = lazy(() =>
  import("../features/marketing/pages/Careers/Careers")
);
export const CourseDetail = lazy(() =>
  import("../features/marketing/pages/CourseDetails/CourseDetails")
);
export const Organization = lazy(() =>
  import("../features/marketing/pages/Contact/Contact")
);
export const Events = lazy(() =>
  import("../features/marketing/pages/Events/Events.jsx")
);
export const HackathonDashboard = lazy(() =>
  import("../features/hackathon/HackathonDashboard.jsx")
);
export const Home = lazy(() =>
  import("../features/marketing/pages/Home/Home")
);
export const LearnerJourney = lazy(() =>
  import("../features/marketing/pages/LearnerJourney/Learner_journey")
);
export const Marketplace = lazy(() =>
  import("../features/marketing/pages/MarketPlace/MarketPlace")
);
export const StudentDashboard = lazy(() =>
  import("../features/student")
);
export const AdminDashboard = lazy(() =>
  import("../features/admin/AdminDashboard")
);
export const InstructorDashboard = lazy(() =>
  import("../features/instructor/InstructorDashboard.jsx")
);
export const GetQuot = lazy(() =>
  import("../features/marketing/pages/get-quote/GetQuot.jsx")
);
export const GetQuotForm = lazy(() =>
  import("../features/marketing/pages/get-quote/GetQuotForm/GetQuotForm.jsx")
);
export const LoginPage = lazy(() =>
  import("../features/auth/LoginPage")
);
export const Partner = lazy(() =>
  import("../features/marketing/pages/Partner/Partner")
);
