import React from "react";
import { Activity, Award, HelpCircle, Star } from "lucide-react";
import { Overview } from "../Overview/Overview";
import { MyCourses } from "../MyCourses/MyCourses";
import { Batches } from "../Batches/Batches";
import { AssessmentEvaluationModule } from "../Evaluation/AssessmentEvaluationModule";
import { LiveSessions } from "../LiveSessions/LiveSessions";
import { InstructorProfile } from "../Profile/InstructorProfile";
import { EmptyModule } from "../common/EmptyModule";
import { EnrolledLearners } from "../Learners/EnrolledLearners";

const EMPTY_PAGES = {
  Certificates: [Award, "No certificates issued yet"],
  "Q&A Forum": [HelpCircle, "No questions yet"],
  Reviews: [Star, "No reviews yet"],
  Analytics: [Activity, "No analytics to show yet"],
};

export function InstructorContentDispatcher(props) {
  const { page, profile, courses, batches, handleNavigate } = props;

  return (
    <main className="instructor-main">
      {page === "Dashboard" && <Overview instructorProfile={profile} />}

      {page === "My Courses" && <MyCourses courses={courses} />}

      {page === "Batches" && (
        <Batches
          batches={batches}
          onAddBatch={props.handleAddBatch}
          onDeleteBatch={props.handleDeleteBatch}
          onUpdateBatch={props.handleUpdateBatch}
          courses={courses}
          onNavigate={handleNavigate}
        />
      )}

      {page === "Assessment & Evaluation" && (
        <AssessmentEvaluationModule
          batches={batches}
          courses={courses}
          learners={[]}
          batchAssessments={props.batchAssessments}
          assessmentAssignments={props.assessmentAssignments}
          onCreateAssessment={props.handleCreateBatchAssessment}
          onAssignAssessmentStudents={props.handleAssignAssessmentStudents}
          studentEvaluations={props.studentEvaluations}
          onSaveEvaluation={props.handleSaveStudentEvaluation}
          subView={props.assessmentSubView}
          onChangeSubView={props.setAssessmentSubView}
          onNavigate={handleNavigate}
        />
      )}

      {page === "Live Sessions" && <LiveSessions courses={courses} />}

      {Object.hasOwn(EMPTY_PAGES, page) && (
        <EmptyModule icon={EMPTY_PAGES[page][0]} title={page} message={EMPTY_PAGES[page][1]} />
      )}

      {page === "Profile" && <InstructorProfile />}

      {page === "Learners" && <EnrolledLearners />}
    </main>
  );
}
