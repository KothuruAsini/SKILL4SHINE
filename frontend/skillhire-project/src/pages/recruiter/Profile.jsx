import React, { useState, useEffect } from 'react';
import RecruiterLayout from '../../components/RecruiterLayout';
import ProfileHeader from '../../components/ProfileHeader';
import RecruiterInfoSection from '../../components/RecruiterInfoSection';
import CompanyDetailsSection from '../../components/CompanyDetailsSection';
import ContactInfoSection from '../../components/ContactInfoSection';
import SocialLinksSection from '../../components/SocialLinksSection';
import HiringPreferencesSection from '../../components/HiringPreferencesSection';
import SecuritySettingsSection from '../../components/SecuritySettingsSection';
import { recruiterApi } from '../../services/recruiterApi';

const Profile = ({ user, onLogout }) => {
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
      setError('Failed to load profile.');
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
      // You may need to implement recruiterApi.uploadCompanyLogo
      // const res = await recruiterApi.uploadCompanyLogo(form);
      // setFormData({ ...formData, company_logo: res.data.logoUrl });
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
        // recruiterApi.updateCompanyDetails(formData) // If available
      ]);
      setEditing(false);
      loadProfile();
    } catch (err) {
      setError('Update failed. Please check your input.');
    }
  };

  const handleChangePassword = () => {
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
            avatarUrl={formData.company_logo}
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

export default Profile;
