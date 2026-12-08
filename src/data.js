// Portfolio content, mirrored from sumaiyya.in. Each section is tied to an
// object in the room (see HOTSPOTS).

const SITE = 'https://sumaiyya.in';

export const PROFILE = {
  name: 'Sumaiyya Mahinn',
  role: 'Product Designer',
  email: 'smahinn1@gmail.com',
  status: 'India · Open to full-time product design roles and the odd freelance project',
  site: SITE,
};

export const SECTIONS = {
  work: {
    title: 'Work',
    tag: '<projects />',
    intro: 'Case studies, strongest first, then the smaller projects.',
    caseStudies: [
      {
        name: 'Version control',
        kind: 'Self-initiated',
        line: 'Git-style history for AI video edits',
        focus: 'Interaction',
        status: 'Prototype',
        href: `${SITE}/work/version-control-video-timelines`,
      },
      {
        name: 'Layer Wellness',
        kind: 'Client · Shopify',
        line: 'A Shopify store the founders run themselves',
        focus: 'Design + build',
        status: 'Live',
        href: `${SITE}/work/layer-wellness-website`,
      },
      {
        name: 'Cylinder',
        kind: 'Client · B2B',
        line: 'Moving a 30-year-old ledger off Windows XP',
        focus: 'Research',
        status: 'In build',
        href: `${SITE}/work/cylinder-management-system`,
      },
      {
        name: 'Pockit',
        kind: 'Client · Mobile',
        line: 'No onboarding and three days to add one',
        focus: 'Design system',
        status: '2026',
        href: `${SITE}/work/pockit-onboarding`,
      },
      {
        name: 'Packr',
        kind: 'Self-initiated · In testing',
        line: 'A packing app for chronic overpackers',
        focus: 'Research',
        status: 'In testing',
        href: `${SITE}/work/packr-travel-app`,
      },
      {
        name: 'Banana Club',
        kind: 'Self-initiated',
        line: 'Putting the answers where shoppers decide',
        focus: 'Strategy',
        status: '14 screens in 3 days',
        href: `${SITE}/work/banana-club-storefront`,
      },
    ],
    sideQuests: [
      { name: '3D interactive portfolio', tags: 'WebGL · Three.js', year: '2025', href: `${SITE}/work/3d-interactive-portfolio` },
      { name: 'SkyRoute 3D mobile game', tags: 'Game UI · Unity · Blender', year: '2024', href: `${SITE}/work/skyroute-3d-mobile-game` },
      { name: 'Abid Refrigeration website', tags: 'Freelance · React · GSAP', year: '2025', href: `${SITE}/work/abid-refrigeration-website` },
      { name: 'TrackItAll student dashboard', tags: 'Dashboard · Data viz', year: '2024', href: `${SITE}/work/trackitall-student-dashboard` },
    ],
  },
  skills: {
    title: 'Skills',
    tag: '<stack />',
    intro: 'The ten things I use most, crossing the way they do in my work.',
    across: ['Figma', 'React', 'Prototype', 'Claude', 'WebGL'],
    down: ['Shopify', 'Firebase', 'GSAP', 'Motion', 'Tokens'],
    toolbox: [
      { group: 'Design systems', items: ['Figma variables & auto layout', 'Component libraries & variants', 'Multi-theme & dark mode', 'Design system audits'] },
      { group: 'Interaction & motion', items: ['Interactive prototypes', 'Interaction specs', 'Micro-interactions', 'Reduced-motion behaviour'] },
      { group: 'Product design', items: ['User flows & wireframes', 'States & edge cases', 'WCAG'] },
      { group: 'AI in the process', items: ['Claude Code & Cursor', 'Designing for model output', 'Confidence & failure states'] },
      { group: 'Build & QA', items: ['HTML, CSS & JavaScript', 'Three.js', 'Git', 'Design QA in dev tools'] },
    ],
  },
  about: {
    title: 'About',
    tag: '<story />',
    story:
      "I studied computer science, two degrees of it, and somewhere in the middle of writing code I realised I cared more about how things felt to use. These days I do the whole thing: talking to the people involved, the screens, the token system underneath, and the code when it needs it. Most of the people I've worked with still message me after the project's done, which I count as the real review.",
    focus: [
      { name: 'Product & UI design', text: 'Research, flows and screens, for apps people use for fun and tools teams use all day.' },
      { name: 'Design systems', text: '300+ tokens on one client system, dark mode as a real mode, and names that let new screens inherit the rules.' },
      { name: 'Design to code', text: 'Enough code to know what a design costs. React, motion, and a hand-built canvas engine when CSS runs out of ideas.' },
    ],
    education: [
      { name: 'MCA · Computer Applications', where: 'Symbiosis Institute of Computer Studies and Research, Pune', when: '2023 – 2025' },
      { name: 'BSc · Computer Science', where: 'Dr. Ambedkar College, Nagpur', when: '2020 – 2023' },
    ],
  },
  contact: {
    title: 'Contact',
    tag: '<mail />',
    links: [
      { label: 'LinkedIn', href: 'https://linkedin.com/in/sumaiyya-patel' },
      { label: 'GitHub', href: 'https://github.com/sumaiyyapatel' },
      { label: 'Behance', href: 'https://www.behance.net/sumaiyyapatel' },
      { label: 'Instagram', href: 'https://www.instagram.com/sumaiyyax' },
    ],
  },
};

// Which mesh in room.glb does what, and where the camera sits relative to
// that mesh's center when it's focused. `action: 'theme'` objects toggle the
// lamp (dark mode) instead of opening a section.
export const HOTSPOTS = [
  { key: 'work', mesh: 'monitor 2', label: 'Work', view: [0.35, 0.25, 1.25] },
  { key: 'skills', mesh: 'monitor 1', label: 'Skills', view: [0.85, 0.3, 0.95] },
  { key: 'about', mesh: 'shelf items', label: 'About', view: [1.35, 0.05, 0.45] },
  { key: 'contact', mesh: 'phone', label: 'Contact', view: [0.45, 0.55, 0.7] },
  { key: 'lamp', mesh: 'lamp.022', label: 'click the lamp!', action: 'theme' },
];

export const SECTION_ORDER = HOTSPOTS.filter((h) => !h.action).map((h) => h.key);
