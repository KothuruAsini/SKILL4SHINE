
import React, { useMemo, useState } from 'react';
import { X, ExternalLink, MapPin, Users, Calendar, Briefcase, DollarSign, GraduationCap } from 'lucide-react';

const FIXED_LOGO_MAP = {
  google: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
  meta: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Meta_Platforms_Inc._logo.svg',
};

const CompanyModal = ({ company, onClose, onApply }) => {
  const [activeTab, setActiveTab] = useState('about');
  const [logoIndex, setLogoIndex] = useState(0);

  const safeCompany = company || {};

  const companyWebsite = safeCompany.website && safeCompany.website.trim()
    ? safeCompany.website.trim()
    : '';

  const logoCandidates = useMemo(() => {
    const candidates = [];
    const pushIfValid = (url) => {
      if (typeof url !== 'string') {
        return;
      }
      const normalized = url.trim();
      if (!normalized) {
        return;
      }
      if (normalized.includes('logo.clearbit.com')) {
        return;
      }
      if (!candidates.includes(normalized)) {
        candidates.push(normalized);
      }
    };

    const normalizedCompany = (safeCompany.company || '').trim().toLowerCase();
    pushIfValid(FIXED_LOGO_MAP[normalizedCompany]);

    pushIfValid(safeCompany.company_logo);

    if (companyWebsite) {
      try {
        const domain = new URL(companyWebsite).hostname.replace(/^www\./, '');
        pushIfValid(`https://unavatar.io/${domain}`);
      } catch {
        // Ignore invalid website URL.
      }
    }

    const companyDomain = (safeCompany.company || '').trim().toLowerCase().replace(/\s+/g, '');
    if (companyDomain) {
      pushIfValid(`https://unavatar.io/${companyDomain}.com`);
    }

    return candidates;
  }, [safeCompany.company_logo, companyWebsite, safeCompany.company]);

  const logoSrc = logoCandidates[logoIndex] || '';

  const handleLogoError = () => {
    setLogoIndex((prev) => prev + 1);
  };

  if (!company) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleExternalApplyClick = (job, url) => {
    if (onApply) {
      onApply(job, { external: true, url });
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Sample jobs data - in real app, fetch from API
  const companyJobs = [
    {
      id: company.id || 1,
      title: company.title || (company.provider ? company.provider : 'Opportunity'),
      location: company.location || company.provider || 'Online',
      salary: company.salary_range || company.price_usd || 'N/A',
      ...company
    }
  ];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-xl max-w-4xl w-full shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="w-16 h-16 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0">
                {logoSrc ? (
                  <img 
                    src={logoSrc}
                    alt={company.company} 
                    className="w-full h-full object-contain p-2"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={handleLogoError}
                  />
                ) : (
                  <span className="text-3xl font-bold text-gray-400">
                    {company.company?.[0] || 'C'}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {company.company || company.title}
                </h2>
                <p className="text-sm text-gray-600 mb-2">
                  {company.industry || company.role || 'Technology Services'}
                </p>
                {companyWebsite && (
                  <a
                    href={companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Visit Website
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('about')}
              className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
                activeTab === 'about' 
                  ? 'text-blue-600' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              About
              {activeTab === 'about' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
                activeTab === 'jobs' 
                  ? 'text-blue-600' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Jobs
              {activeTab === 'jobs' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'about' ? (
            <div className="space-y-6">
              {/* Key Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <MapPin className="w-5 h-5" />
                    <span className="font-semibold text-sm">Location</span>
                  </div>
                  <p className="text-gray-900 font-medium">
                    {company.location || 'Multiple Locations'}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center gap-2 text-green-600 mb-2">
                    <Users className="w-5 h-5" />
                    <span className="font-semibold text-sm">Company Size</span>
                  </div>
                  <p className="text-gray-900 font-medium">
                    {company.size || '1000-5000'}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center gap-2 text-purple-600 mb-2">
                    <Calendar className="w-5 h-5" />
                    <span className="font-semibold text-sm">Founded</span>
                  </div>
                  <p className="text-gray-900 font-medium">
                    {company.founded || '1990'}
                  </p>
                </div>
              </div>

              {/* About Company */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">About Company</h3>
                <p className="text-gray-600 leading-relaxed">
                  {company.description || company.requirements || 
                    'We are a leading company in our industry, committed to innovation and excellence. Join our team to work on exciting projects and grow your career with talented professionals.'}
                </p>
              </div>

              {/* Recruitment Information */}
              <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  Recruitment Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-orange-500" />
                      <span className="text-sm font-semibold text-gray-700">Average Package</span>
                    </div>
                    <p className="text-gray-900 font-medium ml-6">
                      {company.salary_range || company.avgPackage || '4-6 LPA'}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-semibold text-gray-700">Hiring Season</span>
                    </div>
                    <p className="text-gray-900 font-medium ml-6">
                      {company.hiringYear || new Date().getFullYear()}
                    </p>
                  </div>
                  {company.eligibleBranches && (
                    <div className="md:col-span-2">
                      <div className="flex items-center gap-2 mb-2">
                        <GraduationCap className="w-4 h-4 text-purple-500" />
                        <span className="text-sm font-semibold text-gray-700">Eligible Branches</span>
                      </div>
                      <p className="text-gray-900 font-medium ml-6">
                        {company.eligibleBranches}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Skills Required */}
              {company.skills_required && company.skills_required.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Skills Required</h3>
                  <div className="flex flex-wrap gap-2">
                    {company.skills_required.map((skill, index) => (
                      <span 
                        key={index}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg border border-gray-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Open Positions</h3>
              {companyJobs.map((job) => {
                const generatedJobSearchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${job.title || ''} ${job.company || ''}`.trim())}&location=${encodeURIComponent(job.location || '')}`;

                const officialJobUrl = [
                  job.official_url,
                  job.official_website,
                  job.job_url,
                  job.apply_url,
                  job.application_url,
                  job.website,
                  companyWebsite,
                  generatedJobSearchUrl,
                ].find((value) => typeof value === 'string' && value.trim());

                return (
                <div 
                  key={job.id}
                  className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">
                        {job.title}
                      </h4>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {job.salary}
                        </div>
                        {job.work_mode && (
                          <div className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            <span className="capitalize">{job.work_mode}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  {officialJobUrl ? (
                      <button
                        type="button"
                        onClick={() => handleExternalApplyClick(job, officialJobUrl)}
                        className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-5 rounded-lg transition-colors duration-200 whitespace-nowrap ml-4"
                      >
                        Apply Here
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500 ml-4 whitespace-nowrap">
                        No direct application link
                      </span>
                    )}
                    {job.application_deadline && (
                      <div className="ml-4 text-xs text-gray-500">
                        Deadline: {new Date(job.application_deadline).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  {job.description && (
                    <p className="text-sm text-gray-600 mt-2">
                      {job.description.substring(0, 200)}...
                    </p>
                  )}
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyModal;