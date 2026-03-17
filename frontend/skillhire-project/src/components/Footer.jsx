import React from "react";
import "./Footer.css";
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Github } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-container">
      {/* Top Section - Links and Info */}
      <div className="footer-wrapper">
        <div className="footer-content">
          {/* Brand and About */}
          <div className="footer-section footer-brand">
            <div className="footer-logo">
              <div className="logo-symbol">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  <path d="m9 12 2 2 4-4"/>
                </svg>
              </div>
              <span className="logo-name">Skill4Shine</span>
            </div>
            <p className="footer-description">
              Empowering students with AI-driven interview preparation and skill assessment.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="/student/dashboard">Dashboard</a></li>
              <li><a href="/interview-system">Interviews</a></li>
              <li><a href="/my-courses">My Courses</a></li>
              <li><a href="/profile">Profile</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="footer-section">
            <h4 className="footer-title">Resources</h4>
            <ul className="footer-links">
              <li><a href="/scheduler">Interview Scheduler</a></li>
              <li><a href="/roadmap">Roadmap</a></li>
              <li><a href="/analytics">Analytics</a></li>
              <li><a href="/past-interviews">Past Interviews</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="footer-section">
            <h4 className="footer-title">Legal</h4>
            <ul className="footer-links">
              <li><a href="#privacy">Privacy Policy</a></li>
              <li><a href="#terms">Terms of Service</a></li>
              <li><a href="#contact">Contact Us</a></li>
              <li><a href="#disclaimer">Disclaimer</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-section">
            <h4 className="footer-title">Contact</h4>
            <div className="footer-contact">
              <div className="contact-item">
                <Mail size={18} />
                <span>support@skillhire.com</span>
              </div>
              <div className="contact-item">
                <Phone size={18} />
                <span>+1 (800) 123-4567</span>
              </div>
              <div className="contact-item">
                <MapPin size={18} />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="footer-divider-wrapper">
        <div className="footer-divider"></div>
      </div>

      {/* Bottom Section - Copyright and Social */}
      <div className="footer-bottom-wrapper">
        <div className="footer-bottom">
          <div className="footer-copyright">
            <p>&copy; {currentYear} Skill4Shine. All rights reserved.</p>
          </div>

          <div className="footer-social">
            <a href="#facebook" className="social-link" title="Facebook" aria-label="Visit Skill4Shine on Facebook">
              <Facebook size={20} />
            </a>
            <a href="#twitter" className="social-link" title="Twitter" aria-label="Visit Skill4Shine on Twitter">
              <Twitter size={20} />
            </a>
            <a href="#linkedin" className="social-link" title="LinkedIn" aria-label="Visit Skill4Shine on LinkedIn">
              <Linkedin size={20} />
            </a>
            <a href="#github" className="social-link" title="GitHub" aria-label="Visit Skill4Shine on GitHub">
              <Github size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
