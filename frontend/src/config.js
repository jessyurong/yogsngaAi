const DEPARTMENT_NAME = 'BSIT Department';
const SCHOOL_NAME = 'CPSU Main Campus';
const APP_NAME = 'Yogsnga AI';
const TAGLINE = 'Campus answers for BSIT students';
const DESCRIPTION =
  'Ask about BSIT courses, enrollment, faculty, campus locations, and programming. Answers come from the department\u2019s own reference information, so you get campus specifics.';

const QUICK_TOPICS = [
  {
    label: 'BSIT courses',
    description: 'Subjects, curriculum, and specializations',
    icon: 'BookOpen',
    prompt: 'What courses are offered in the BSIT program?',
  },
  {
    label: 'Enrollment steps',
    description: 'Requirements and where to go on campus',
    icon: 'ClipboardList',
    prompt: 'How do I enroll as a BSIT student?',
  },
  {
    label: 'Faculty and staff',
    description: 'Who teaches and who to approach',
    icon: 'Users',
    prompt: 'Who are the faculty members in the BSIT department?',
  },
  {
    label: 'Campus and labs',
    description: 'Locations and facilities at Main Campus',
    icon: 'MapPin',
    prompt: 'Where is the BSIT department located on campus?',
  },
  {
    label: 'Programming help',
    description: 'Concepts, code, and debugging',
    icon: 'Code2',
    prompt: 'I need help with programming. Can you assist me?',
  },
  {
    label: 'About Jessie',
    description: 'Fun facts about the developer',
    icon: 'Coffee',
    prompt: 'Tell me a fun fact about Jessie.',
  },
];

const SHOWCASE_QUESTIONS = [
  'What are the enrollment requirements?',
  'Where can I find the BSIT department?',
  'What courses are offered in BSIT?',
  'Who are the BSIT faculty?',
];

const SHOWCASE_SERVICES = [
  'Explore BSIT information',
  'Get campus information',
  'Ask about enrollment',
  'Learn about faculty and staff',
  'Get programming help',
];

export {
  DEPARTMENT_NAME,
  SCHOOL_NAME,
  APP_NAME,
  TAGLINE,
  DESCRIPTION,
  QUICK_TOPICS,
  SHOWCASE_QUESTIONS,
  SHOWCASE_SERVICES,
};
