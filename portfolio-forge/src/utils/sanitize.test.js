import { sanitizeForPublic } from './sanitize';

const sample = () => ({
  userName: 'A',
  address: { value: '12 Secret St', showOnPage: true },
  profilePicDataUrl: 'data:image/png;base64,AAAA',
  location: { value: 'Pune', showOnPage: false },
  hardSkills: { showOnPage: false, items: ['Hidden'] },
  projects: { showOnPage: true, items: [{ title: 'P' }] },
  education: {
    college: { name: 'C', course: 'X', gradYear: '2026', showOnPage: true },
    class12: { school: 'S', percentage: '99', board: 'B', passingYear: '2020', showOnPage: false },
  },
});

test('removes private and hidden data', () => {
  const out = sanitizeForPublic(sample());
  expect(out.address).toBeUndefined();
  expect(out.profilePicDataUrl).toBeUndefined();
  expect(out.location.value).toBe('');
  expect(out.hardSkills.items).toEqual([]);
  expect(out.education.class12.school).toBe('');
  expect(out.education.class12.percentage).toBe('');
});

test('keeps visible data and does not mutate the input', () => {
  const input = sample();
  const out = sanitizeForPublic(input);
  expect(out.projects.items).toHaveLength(1);
  expect(out.education.college.name).toBe('C');
  expect(input.address.value).toBe('12 Secret St');
});

test('keeps a hidden-on-page section that is switched on for the resume', () => {
  const data = { ...sample(), blogPosts: { showOnPage: false, showOnResume: true, items: [{ title: 'T', content: 'c' }] }, customSections: { showOnPage: false, items: [{ title: 'X' }] } };
  const out = sanitizeForPublic(data);
  expect(out.blogPosts.items).toHaveLength(1);
  expect(out.customSections.items).toEqual([]);
});

describe('published copy stays within the Firestore rule limits', () => {
  const full = () => ({
    userName: 'A', userSubtitle: 'B', profilePicUrl: '', bio: 'x'.repeat(300),
    location: { value: 'Pune', showOnPage: true }, address: { value: 'secret', showOnPage: true },
    links: { linkedin: '', github: '', email: 'a@b.c' },
    hardSkills: { showOnPage: true, items: ['a'] }, softSkills: { showOnPage: true, items: [] }, interests: { showOnPage: false, items: ['zzhobby'] },
    certifications: { showOnPage: true, items: [] },
    education: { college: { name: '', course: '', gradYear: '', showOnPage: true }, class12: { showOnPage: false, school: 'zzschool' }, class10: { showOnPage: false } },
    projects: { showOnPage: true, items: [] }, portfolioLink: { value: '', showOnPage: true },
    blogPosts: { showOnPage: false, showOnResume: false, items: [] }, customSections: { title: 'T', showOnPage: false, showOnResume: false, items: [] },
    theme: { font: 'Poppins', backgroundColor: '#000', textColor: '#fff', accentColor: '#f0f', layout: 'standard', showConstellation: true, showBackdrop: true },
    resume: { pageSize: 'a4', font: 'times', baseSize: 11, margin: 40, lineHeight: 1.3, accent: '#112233', order: ['summary'], hidden: [] },
    undefinedField: undefined,
  });
  test('fewer than 40 top-level keys including the server timestamp, nothing undefined, address removed', () => {
    const pub = sanitizeForPublic(full());
    expect(Object.keys({ ...pub, publishedAt: 1 }).length).toBeLessThanOrEqual(40);
    expect(JSON.stringify(pub)).not.toMatch(/zzhobby|zzschool|zzaddress/);
    expect(Object.values(pub).includes(undefined)).toBe(false);
    expect(pub.resume.font).toBe('times');
    expect(pub.theme.showBackdrop).toBeUndefined(); // removed features never reach the public copy
    expect(pub.theme.showConstellation).toBeUndefined();
  });
});
