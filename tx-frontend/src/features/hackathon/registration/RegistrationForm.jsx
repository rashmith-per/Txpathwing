import React, { useMemo, useState } from "react";
import ProgressBar from "./RegistrationCards/ProgressBar";
import RegistrationType from "./RegistrationCards/RegistrationType";
import TeamLeadDetails from "./RegistrationCards/TeamLeadDetails";
import TeamMembers from "./RegistrationCards/TeamMembers";
import StudentDetails from "./RegistrationCards/StudentDetails";
import TechnologySkills from "./RegistrationCards/TechnologySkills";
import ChallengeSelection from "./RegistrationCards/ChallengeSelection";
import ProjectIdea from "./RegistrationCards/ProjectIdea";
import Experience from "./RegistrationCards/Experience";
import Institution from "./RegistrationCards/Institution";
import Declaration from "./RegistrationCards/Declaration";
import ReviewSubmit from "./RegistrationCards/ReviewSubmit";
import Success from "./RegistrationCards/Success";
import { StepSaveContext } from "./RegistrationCards/StepSave";
import { useRegistrationDraft } from "./useRegistrationDraft";
import "./RegistrationForm.css";

const steps = [
  { key: "type", label: "Registration Type" },
  { key: "lead", label: "Team Lead Details" },
  { key: "members", label: "Team Members" },
  { key: "student", label: "Student Details" },
  { key: "technology", label: "Technology & Skills" },
  { key: "challenge", label: "Challenge Selection" },
  { key: "idea", label: "Project Idea" },
  { key: "experience", label: "Experience" },
  { key: "institution", label: "Institution" },
  { key: "declaration", label: "Declaration & Consent" },
  { key: "review", label: "Review & Submit" }
];

export default function RegistrationForm() {
  const draft = useRegistrationDraft();
  const { data, currentStep, savedSteps, saving, saveError } = draft;
  const [registrationId, setRegistrationId] = useState("");
  const setCurrentStep = step => draft.patch({ currentStep: step });

  const visibleSteps = useMemo(() => {
    if (data.participantType === "individual") {
      return steps.filter(step => !["lead", "members"].includes(step.key));
    }
    return steps.filter(step => step.key !== "student");
  }, [data.participantType]);

  const stepIndex = Math.min(currentStep, visibleSteps.length - 1);
  const currentKey = visibleSteps[stepIndex]?.key;
  const sectionIndexes = Object.fromEntries(visibleSteps.map((step, index) => [step.key, index]));

  const completedSteps = visibleSteps.flatMap((step, index) => (savedSteps.includes(step.key) ? [index] : []));

  const updateSection = (section, values) => {
    draft.setDraft(prev => ({ ...prev, data: { ...prev.data, [section]: { ...prev.data[section], ...values } } }));
  };

  const updateRoot = values => draft.setDraft(prev => ({ ...prev, data: { ...prev.data, ...values } }));

  // Moves on only once the step is in the database.
  const markCompleteAndNext = () => draft.saveStep(currentKey, () => setCurrentStep(stepIndex + 1));

  const goBack = () => setCurrentStep(Math.max(0, stepIndex - 1));

  const jumpTo = index => {
    if (index <= stepIndex && (index === stepIndex || completedSteps.includes(index))) {
      setCurrentStep(index);
    }
  };

  const submit = () =>
    draft.submit(id => {
      draft.reset();
      setRegistrationId(id);
    });

  const restart = () => {
    draft.reset();
    setRegistrationId("");
  };

  const edit = index => setCurrentStep(index);

  const stepViews = {
    type: () => <RegistrationType data={data} update={updateRoot} onNext={markCompleteAndNext} />,
    lead: () => <TeamLeadDetails data={data.lead} update={values => updateSection("lead", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    members: () => <TeamMembers data={data} update={updateRoot} onNext={markCompleteAndNext} onBack={goBack} />,
    student: () => <StudentDetails data={data.student} update={values => updateSection("student", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    technology: () => <TechnologySkills data={data.technology} update={values => updateSection("technology", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    challenge: () => <ChallengeSelection data={data.challenge} update={values => updateSection("challenge", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    idea: () => <ProjectIdea data={data.idea} update={values => updateSection("idea", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    experience: () => <Experience data={data.experience} update={values => updateSection("experience", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    institution: () => <Institution data={data.institution} update={values => updateSection("institution", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    declaration: () => <Declaration data={data.declaration} update={values => updateSection("declaration", values)} onNext={markCompleteAndNext} onBack={goBack} />,
    review: () => <ReviewSubmit data={data} sectionIndexes={sectionIndexes} onBack={goBack} onSubmit={submit} onEdit={edit} submitting={saving} errorMessage={saveError} />,
  };

  const content =
    registrationId ? (
      <Success registrationId={registrationId} onRestart={restart} />
    ) : (
      stepViews[currentKey]?.() ?? null
    );

  return (
    <main className="page">
      <div className="pageHeader">
        <div>
          <span className="eyebrow">TXPathWing Hackathon 2026</span>
          <h1>Complete Your Registration</h1>
          <p>Enter your details section by section and review the complete information before submitting.</p>
        </div>
      </div>

      <ProgressBar
        steps={visibleSteps}
        currentStep={registrationId ? visibleSteps.length : stepIndex}
        completedSteps={completedSteps}
        onStepClick={jumpTo}
      />

      <StepSaveContext.Provider value={{ saved: savedSteps.includes(currentKey), saving, error: saveError }}>
        {content}
      </StepSaveContext.Provider>
    </main>
  );
}