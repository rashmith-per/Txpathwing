import CTA from "../../components/CTA/CTA";
import Mode from "../../components/Modes/Modes";
import FAQ from "../../components/FAQ/FAQ";
import Courses from "../Courses/Courses";
import Hero from "../../components/Hero/Hero";
import HiringPartners from "../../components/HiringPartners/HiringPartner";
import WhoWeAre from "../../components/WhoWeAre/WhoWeAre";
import StudentReviews from "../StudentReviews/StudentReviews";
import Programtraning from "../../components/ProgramTraning/programtraning";
import InternshipSection from "../../components/Internship/Internship";
import BlogStories from "../Blog/BlogStories";
 
const Home = () => {
  return (
    <>
      <Hero />

      

      {/* who we are Section */}
      <WhoWeAre />
      < Programtraning />

      <Mode />

      < InternshipSection/>
 
      {/* Courses Section */}
      <Courses />
     
      <HiringPartners />
 
      {/* CTA / Credential Verification */}
      <CTA />
 
 
      <BlogStories />

      <StudentReviews/>
 
      {/* FAQ Section */}
      <FAQ />
 
    </>
   
  );
}
 
export default Home;
 