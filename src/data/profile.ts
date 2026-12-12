// Edit resume content here. Chinese and English copy are authored separately.
type Copy = { zh: string; en: string };
type Experience = {
  period: string;
  title: Copy;
  organization: Copy;
  logo?: string; // Store the original artwork in public/images/organizations/.
  description: Copy;
};
type Publication = { title: string; authors: string; venue: string; year: number; href?: string };
type Project = { name: string; description: Copy; href?: string; stack?: string[] };
export type ProfileLinkData = { label: string; href: string; icon?: string };
export const githubProfile = {
  label: 'GitHub',
  href: 'https://github.com/whateverzpy',
  icon: 'icon-[octicon--mark-github-16]',
};
export const profile: {
  name: Copy;
  introduction: Copy;
  education: Experience[];
  experience: Experience[];
  publications: Publication[];
  projects: Project[];
  skills: { label: Copy; items: string[] }[];
  links: ProfileLinkData[];
} = {
  name: { zh: '朱培懿', en: 'Peiyi Zhu' },
  introduction: {
    zh: '我在哈工大（深圳）学习计算机科学。这里收录我的课程笔记和技术文章。',
    en: 'I study computer science at Harbin Institute of Technology, Shenzhen. I write about my coursework and programming.',
  },
  education: [{
    period: '2023.09 — 2027.06',
    title: { zh: '计算机科学与技术 · 本科', en: 'Computer Science and Technology · Undergraduate' },
    organization: { zh: '哈尔滨工业大学（深圳）', en: 'Harbin Institute of Technology, Shenzhen' },
    logo: '/images/organizations/harbin-institute-of-technology.svg',
    description: { zh: '', en: '' },
  }],
  experience: [],
  publications: [],
  projects: [],
  skills: [],
  links: [{ ...githubProfile, label: '@whateverzpy' }],
};
