// Types for Profile and Resume Builder
export const Education = {
  school: '',
  degree: '',
  field: '',
  startDate: '',
  endDate: '',
  gradeType: 'Percentage',
  grade: '',
  description: '',
  skills: []
};

export const Experience = {
  role: '',
  company: '',
  duration: '',
  description: ''
};

export const Project = {
  title: '',
  description: '',
  link: ''
};

export const Certificate = {
  title: '',
  issuer: '',
  date: ''
};

export const Achievement = {
  title: '',
  description: ''
};

export const CodingProfile = {
  platform: '',
  username: '',
  url: ''
};

export const ProfileData = {
  name: '',
  handle: '',
  college: '',
  about: '',
  skills: [],
  education: [],
  experience: [],
  responsibilities: [],
  projects: [],
  certificates: [],
  achievements: [],
  codingProfiles: [],
  socialLinks: {
    linkedin: null,
    github: null,
    twitter: null,
    instagram: null,
    website: null,
    codeforces: null,
    codechef: null,
    leetcode: null,
    hackerrank: null,
    geeksforgeeks: null
  },
  rank: 0,
  totalPoints: 0,
  streak: 0,
  maxStreak: 0,
  profileImage: '',
  bannerImage: ''
};
