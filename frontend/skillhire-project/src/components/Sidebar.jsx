import "./Sidebar.css";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Mic,
  FileText,
  HelpCircle,
  History,
  LogOut,
  ChevronDown,
  BookOpen,
  Briefcase,
  User,
  Home,
  Bot,
  Users,
  GitFork,
  Star,
  MessageCircle,
  Settings
} from "lucide-react";
import { useEffect, useState } from "react";

const Sidebar = ({ onLogout, user, onExpandChange }) => {
  const [expanded, setExpanded] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const isRecruiter = user?.role === 'recruiter';

  const handleExpand = (value) => {
    setExpanded(value);
    onExpandChange?.(value);
    document.body.classList.toggle("sidebar-expanded", value);
  };

  useEffect(() => {
    document.body.classList.toggle("sidebar-expanded", expanded);
    return () => {
      document.body.classList.remove("sidebar-expanded");
    };
  }, [expanded]);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  // Determine the correct profile route based on user role
  const profileRoute = user?.role === 'recruiter' ? '/recruiter/profile' : '/student/profile';

  return (
    <aside 
      className={`sidebar ${expanded ? "expanded" : "collapsed"}`}
      onMouseEnter={() => handleExpand(true)}
      onMouseLeave={() => handleExpand(false)}
    >
      {/* Header */}
      <div className="sidebar-header">
        {expanded && <h2 className="logo">Skill4Shine</h2>}
      </div>

      <nav className="sidebar-nav">
        <SidebarItem to="/home" icon={<Home />} label="Home" expanded={expanded} end />

        {!isRecruiter && (
          <>
            <SidebarItem to="/student/dashboard" icon={<LayoutDashboard />} label="Dashboard" expanded={expanded} />
            <SidebarItem to="/student/analytics" icon={<BarChart3 />} label="Analytics" expanded={expanded} />

            <Dropdown
              icon={<HelpCircle />}
              label="Interview Prep"
              expanded={expanded}
              isOpen={openDropdown === "interview"}
              onClick={() => toggleDropdown("interview")}
            >
              <SidebarSubItem to="/student/scheduler" label="Interview Scheduler" />
              <SidebarSubItem to="/student/previous-questions" label="Previous Year Questions" />
              <SidebarSubItem to="/student/interview-score" label="Score" />
            </Dropdown>

            <SidebarItem to="/student/mock-interview" icon={<Mic />} label="Take Interview" expanded={expanded} />
            <SidebarItem to="/student/voice-assistant" icon={<Bot />} label="Voice Assistant" expanded={expanded} />
            <SidebarItem to="/student/past-interviews" icon={<History />} label="Past Interviews" expanded={expanded} />

            <Dropdown
              icon={<BookOpen />}
              label="Courses"
              expanded={expanded}
              isOpen={openDropdown === "courses"}
              onClick={() => toggleDropdown("courses")}
            >
              <SidebarSubItem to="/student/courses" label="All Courses" />
              <SidebarSubItem to="/student/my-courses" label="My Courses" />
            </Dropdown>

            <SidebarItem to="/student/jobs" icon={<Briefcase />} label="Find Jobs" expanded={expanded} />
            <SidebarItem to="/student/resume" icon={<FileText />} label="Resume & Cover Letter" expanded={expanded} />
          </>
        )}
        
        {isRecruiter && (
          <>
            <SidebarItem to="/recruiter/dashboard" icon={<LayoutDashboard />} label="Dashboard" expanded={expanded} />
            <SidebarItem to="/recruiter/candidates" icon={<Users />} label="Candidate Database" expanded={expanded} />
            <SidebarItem to="/recruiter/analytics" icon={<BarChart3 />} label="Analytics" expanded={expanded} />
            <SidebarItem to="/recruiter/pipeline" icon={<GitFork />} label="Hiring Pipeline" expanded={expanded} />
            <SidebarItem to="/recruiter/shortlists" icon={<Star />} label="Shortlists" expanded={expanded} />
            <SidebarItem to="/recruiter/interviews" icon={<Mic />} label="Interviews" expanded={expanded} />
            <SidebarItem to="/recruiter/jobs" icon={<Briefcase />} label="Job Applications" expanded={expanded} />
            <SidebarItem to="/recruiter/messages" icon={<MessageCircle />} label="Messages" expanded={expanded} />
            <SidebarItem to="/recruiter/settings" icon={<Settings />} label="Settings" expanded={expanded} />
            <SidebarItem to="/recruiter/profile" icon={<User />} label="Profile" expanded={expanded} />
          </>
        )}
        {!isRecruiter && (
          <SidebarItem to={profileRoute} icon={<User />} label="Profile" expanded={expanded} />
        )}
      </nav>

      <button className="logout" onClick={onLogout} data-label="Logout">

        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
};

/* ---------- Components ---------- */

const SidebarItem = ({ to, icon, label, expanded, end }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      `sidebar-item ${isActive ? "active" : ""}`
    }
    data-label={label}
  >
    {icon}
    <span className="item-text">{label}</span>
  </NavLink>
);

const SidebarSubItem = ({ to, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `sidebar-sub-item ${isActive ? "active" : ""}`
    }
  >
    {label}
  </NavLink>
);

const Dropdown = ({ icon, label, expanded, isOpen, onClick, children }) => (
  <div className="sidebar-dropdown">
    <div
      className={`sidebar-item dropdown-trigger ${isOpen ? "open" : ""}`}
      onClick={expanded ? onClick : undefined}
    >
      {icon}
      {expanded && (
        <>
          <span>{label}</span>
          <ChevronDown className={`chevron ${isOpen ? "rotate" : ""}`} size={18} />
        </>
      )}
    </div>

    {expanded && isOpen && <div className="dropdown-menu">{children}</div>}
  </div>
);

export default Sidebar;
