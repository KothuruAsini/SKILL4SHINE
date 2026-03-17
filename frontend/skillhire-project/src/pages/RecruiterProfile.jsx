import React, { useState, useEffect } from 'react';
import { recruiterApi } from '../services/recruiterApi';
import RecruiterLayout from '../components/RecruiterLayout';
import { User, Building, Mail, Globe, Briefcase, Shield, Key, CheckCircle, Settings, Lock, Edit } from 'lucide-react';
import styles from './RecruiterProfile.module.css';

// ProfileHeader component
const ProfileHeader = ({
  avatarUrl,
  recruiterName,
  recruiterRole,
  companyName,
  location,
  tagline,
  onEditProfile,
  onEditCompany,
  onChangePassword,
  isEditing
}) => (
  <div className={styles['profile-header']}>
    <div className="flex items-center gap-6">
      <div className={styles['profile-avatar']}>
        {avatarUrl ? (
          <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
        ) : (
          <User size={48} className="text-blue-400" />
        )}
      </div>
      <div className={styles['profile-header-info']}>
        <h2>
          {recruiterName}
        </h2>
        <div className={styles.role}>{recruiterRole}</div>
        <div className={styles.company}>{companyName} <span className="mx-1">•</span> {location}</div>
        <div className={styles.tagline}>{tagline}</div>
      </div>
    </div>
    <div className={styles['profile-header-actions']}>
      <button
        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition"
        onClick={onEditProfile}
        type="button"
      >
        <Edit size={16} /> {isEditing ? 'Cancel' : 'Edit Profile'}
      </button>
      <button
        className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded font-semibold hover:bg-gray-300 transition"
        onClick={onEditCompany}
        type="button"
      >
        <Building size={16} /> Update Company Info
      </button>
      <button
        className="flex items-center gap-2 bg-gray-100 text-blue-600 px-4 py-2 rounded font-semibold hover:bg-blue-50 transition"
        onClick={onChangePassword}
        type="button"
      >
        <Lock size={16} /> Change Password
      </button>
    </div>
  </div>
);

// RecruiterInfoSection
const RecruiterInfoSection = ({ formData, onChange, editing }) => (
  <section className={styles['profile-section']}>
    <div className={styles['profile-section-title']}>
      <User className="w-8 h-8 text-white" /> Recruiter Information
    </div>
    <div className={styles['profile-form-grid']}>
      <div>
        <label className={styles['profile-form-label']}>Full Name</label>
        <input
          type="text"
          value={formData.full_name || ''}
          onChange={e => onChange({ ...formData, full_name: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Designation</label>
        <input
          type="text"
          value={formData.designation || ''}
          onChange={e => onChange({ ...formData, designation: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Department</label>
        <input
          type="text"
          value={formData.department || ''}
          onChange={e => onChange({ ...formData, department: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Experience (years)</label>
        <input
          type="number"
          value={formData.experience_years || ''}
          onChange={e => onChange({ ...formData, experience_years: parseInt(e.target.value) })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className={styles['profile-form-label']}>Recruiter Bio</label>
        <textarea
          value={formData.bio || ''}
          onChange={e => onChange({ ...formData, bio: e.target.value })}
          className={styles['profile-form-textarea']}
          disabled={!editing}
        />
      </div>
    </div>
  </section>
);

// CompanyDetailsSection
const CompanyDetailsSection = ({ formData, onChange, editing, onLogoUpload }) => (
  <section className={styles['profile-section']}>
    <div className={styles['profile-section-title']}>
      <Building className="w-8 h-8 text-white" /> Company Details
    </div>
    <div className={styles['profile-form-grid']}>
      <div>
        <label className={styles['profile-form-label']}>Company Name</label>
        <input
          type="text"
          value={formData.company_name || ''}
          onChange={e => onChange({ ...formData, company_name: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Company Logo</label>
        <input
          type="file"
          accept="image/*"
          onChange={onLogoUpload}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
        {formData.company_logo && (
          <img src={formData.company_logo} alt="Company Logo" style={{ marginTop: 8, width: 80, height: 80, objectFit: 'contain', borderRadius: 12, border: '1px solid #e5e7eb' }} />
        )}
      </div>
      <div>
        <label className={styles['profile-form-label']}>Industry Type</label>
        <input
          type="text"
          value={formData.industry || ''}
          onChange={e => onChange({ ...formData, industry: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Company Size</label>
        <select
          value={formData.company_size || ''}
          onChange={e => onChange({ ...formData, company_size: e.target.value })}
          className={styles['profile-form-select']}
          disabled={!editing}
        >
          <option value="">Select size</option>
          <option>51-200</option>
          <option>201-500</option>
          <option>500+</option>
        </select>
      </div>
      <div>
        <label className={styles['profile-form-label']}>Website</label>
        <input
          type="url"
          value={formData.website || ''}
          onChange={e => onChange({ ...formData, website: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Headquarters Location</label>
        <input
          type="text"
          value={formData.hq || ''}
          onChange={e => onChange({ ...formData, hq: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className={styles['profile-form-label']}>Company Description</label>
        <textarea
          value={formData.description || ''}
          onChange={e => onChange({ ...formData, description: e.target.value })}
          className={styles['profile-form-textarea']}
          disabled={!editing}
        />
      </div>
    </div>
  </section>
);

// ContactInfoSection
const ContactInfoSection = ({ formData, onChange, editing }) => (
  <section className={styles['profile-section']}>
    <div className={styles['profile-section-title']}>
      <Mail className="w-8 h-8 text-white" /> Contact Information
    </div>
    <div className={styles['profile-form-grid']}>
      <div>
        <label className={styles['profile-form-label']}>Official Email</label>
        <input
          type="email"
          value={formData.email || ''}
          onChange={e => onChange({ ...formData, email: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Phone Number</label>
        <input
          type="tel"
          value={formData.phone || ''}
          onChange={e => onChange({ ...formData, phone: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className={styles['profile-form-label']}>Office Address</label>
        <input
          type="text"
          value={formData.address || ''}
          onChange={e => onChange({ ...formData, address: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div className="md:col-span-2">
        <label className={styles['profile-form-label']}>LinkedIn Profile</label>
        <input
          type="url"
          value={formData.linkedin || ''}
          onChange={e => onChange({ ...formData, linkedin: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
    </div>
  </section>
);

// SocialLinksSection
const SocialLinksSection = ({ formData, onChange, editing }) => (
  <section className={styles['profile-section']}>
    <div className={styles['profile-section-title']}>
      <Globe className="w-8 h-8 text-white" /> Social Links
    </div>
    <div className={styles['profile-form-grid']}>
      <div>
        <label className={styles['profile-form-label']}>LinkedIn</label>
        <input
          type="url"
          value={formData.linkedin || ''}
          onChange={e => onChange({ ...formData, linkedin: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Website</label>
        <input
          type="url"
          value={formData.website || ''}
          onChange={e => onChange({ ...formData, website: e.target.value })}
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
    </div>
  </section>
);

// HiringPreferencesSection
const HiringPreferencesSection = ({ formData, onChange, editing }) => (
  <section className={styles['profile-section']}>
    <div className={styles['profile-section-title']}>
      <Briefcase className="w-8 h-8 text-white" /> Hiring Preferences
    </div>
    <div className={styles['profile-form-grid']}>
      <div>
        <label className={styles['profile-form-label']}>Preferred Domains</label>
        <input
          type="text"
          value={formData.domains || ''}
          onChange={e => onChange({ ...formData, domains: e.target.value })}
          placeholder="e.g. Software, Data Science, Marketing"
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Experience Levels</label>
        <input
          type="text"
          value={formData.experience_levels || ''}
          onChange={e => onChange({ ...formData, experience_levels: e.target.value })}
          placeholder="e.g. Fresher, 1–3 years, 3–5 years"
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Preferred Skills</label>
        <input
          type="text"
          value={formData.skills || ''}
          onChange={e => onChange({ ...formData, skills: e.target.value })}
          placeholder="e.g. React, Python, SQL"
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
      <div>
        <label className={styles['profile-form-label']}>Interview Formats</label>
        <input
          type="text"
          value={formData.interview_formats || ''}
          onChange={e => onChange({ ...formData, interview_formats: e.target.value })}
          placeholder="e.g. AI interview, live interview, technical assessment"
          className={styles['profile-form-input']}
          disabled={!editing}
        />
      </div>
    </div>
  </section>
);

// SecuritySettingsSection
const SecuritySettingsSection = ({ formData, onChange, editing, onChangePassword }) => (
  <section className={styles['profile-section']}>
    <div className={styles['profile-section-title']}>
      <Shield className="w-8 h-8 text-white" /> Security Settings
    </div>
    <div className={styles['profile-form-grid']}>
      <div className="flex items-center gap-2">
        <Key size={16} />
        <span className="font-semibold">Password:</span>
        <span className="text-gray-500">********</span>
        <button
          className="text-blue-600 hover:underline ml-2"
          type="button"
          onClick={onChangePassword}
        >
          Change
        </button>
      </div>
      <div className="flex items-center gap-2">
        <CheckCircle size={16} className="text-green-500" />
        <span className="font-semibold">Account Verified:</span>
        <span className="text-gray-600">{formData.verified ? 'Yes' : 'No'}</span>
      </div>
      <div className="flex items-center gap-2">
        <Settings size={16} />
        <span className="font-semibold">Notifications:</span>
        <span className="text-gray-600">{formData.notifications ? 'Enabled' : 'Disabled'}</span>
      </div>
    </div>
  </section>
);

// Avatar upload handler
const handleAvatarUpload = async (e) => {
  if (!e.target.files?.length) return;
  const file = e.target.files[0];
  const form = new FormData();
  form.append('avatar', file);
  try {
    const res = await recruiterApi.uploadRecruiterAvatar(form);
    setFormData({ ...formData, avatarUrl: res.data.avatar_url });
  } catch (err) {
    setError('Avatar upload failed.');
  }
};

const RecruiterProfile = ({ user, onLogout }) => {
  const [profile, setProfile] = useState({});
  const [company, setCompany] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileRes, settingsRes] = await Promise.all([
        recruiterApi.getRecruiterProfile(),
        recruiterApi.getRecruiterSettings()
      ]);
      setProfile(profileRes.data.recruiter);
      setCompany(profileRes.data.company);
      setFormData({ ...profileRes.data.recruiter, ...profileRes.data.company, ...settingsRes.data });
    } catch (error) {
      setError('Failed to load profile. ' + (error?.message || '') + (error?.response ? ' [' + error.response.status + ' ' + (error.response.data?.detail || error.response.statusText) + ']' : ''));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (newData) => setFormData(newData);

  const handleLogoUpload = async (e) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    const form = new FormData();
    form.append('logo', file);
    try {
      const res = await recruiterApi.uploadCompanyLogo(form);
      setFormData({ ...formData, company_logo: res.data.logoUrl });
    } catch (err) {
      setError('Logo upload failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await Promise.all([
        recruiterApi.updateRecruiterProfile(formData),
        recruiterApi.updateRecruiterSettings(formData),
        recruiterApi.updateCompanyDetails(formData)
      ]);
      setEditing(false);
      loadProfile();
    } catch (err) {
      setError('Update failed. Please check your input.');
    }
  };

  const handleChangePassword = () => {
    // Open password change modal or redirect to password page
    alert('Password change functionality goes here.');
  };

  if (loading) {
    return (
      <RecruiterLayout user={user} onLogout={onLogout}>
        <div className="max-w-5xl mx-auto w-full">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm text-slate-600">
            Loading profile...
          </div>
        </div>
      </RecruiterLayout>
    );
  }

  return (
    <RecruiterLayout user={user} onLogout={onLogout}>
      <div className="max-w-5xl mx-auto w-full h-[calc(100vh-80px)] overflow-y-auto custom-scrollbar">
        <form onSubmit={handleSubmit} className="space-y-8 pb-6">
          <ProfileHeader
            avatarUrl={formData.avatarUrl || formData.company_logo}
            recruiterName={formData.full_name || user?.name || user?.username || 'Recruiter'}
            recruiterRole={formData.designation || 'HR Manager'}
            companyName={formData.company_name || company?.name || ''}
            location={formData.hq || company?.hq || ''}
            tagline={formData.tagline || company?.tagline || ''}
            onEditProfile={() => setEditing((v) => !v)}
            onEditCompany={() => setEditing((v) => !v)}
            onChangePassword={handleChangePassword}
            isEditing={editing}
          />
          {/* Avatar upload UI */}
          {editing && (
            <div className="mb-4">
              <label className="block font-semibold mb-2">Upload Avatar</label>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} />
            </div>
          )}
          {error && <div className="text-red-600 font-semibold mb-4">{error}</div>}
          <RecruiterInfoSection formData={formData} onChange={handleChange} editing={editing} />
          <CompanyDetailsSection formData={formData} onChange={handleChange} editing={editing} onLogoUpload={handleLogoUpload} />
          <ContactInfoSection formData={formData} onChange={handleChange} editing={editing} />
          <SocialLinksSection formData={formData} onChange={handleChange} editing={editing} />
          <HiringPreferencesSection formData={formData} onChange={handleChange} editing={editing} />
          <SecuritySettingsSection formData={formData} onChange={handleChange} editing={editing} onChangePassword={handleChangePassword} />
          <div className="flex flex-col md:flex-row gap-4">
            {editing && (
              <>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-4 px-8 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all text-lg"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => { setEditing(false); loadProfile(); }}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-4 px-8 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all text-lg"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </RecruiterLayout>
  );
};

export default RecruiterProfile;

