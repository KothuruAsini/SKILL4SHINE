import React, { useState } from "react";
import ProfileNew from "./ProfileNew";
import ResumeBuilder from "./ResumeBuilder";
import Enhance from "./Enhance";

const ProfileIndex = ({ user, onLogout, onUpdateUser }) => {
  const [activeView, setActiveView] = useState("profile"); // profile, resume, enhance

  const handleNavigate = (view) => {
    setActiveView(view);
  };

  const handleBack = () => {
    setActiveView("profile");
  };

  // Pass navigation props to components
  const commonProps = {
    user,
    onLogout,
    onNavigate: handleNavigate,
  };

  return (
    <>
      {activeView === "profile" && (
        <ProfileNew
          {...commonProps}
          onUpdateUser={onUpdateUser}
          onNavigateToResume={() => handleNavigate("resume")}
          onNavigateToEnhance={() => handleNavigate("enhance")}
        />
      )}
      {activeView === "resume" && (
        <ResumeBuilder {...commonProps} onBack={handleBack} />
      )}
      {activeView === "enhance" && (
        <Enhance {...commonProps} onBack={handleBack} />
      )}
    </>
  );
};

export default ProfileIndex;
