export type SlideMotif =
  | 'charter'
  | 'keynote'
  | 'innovation'
  | 'hackathon'
  | 'quiz'
  | 'workshop'
  | 'alumni'
  | 'ai'
  | 'policy'
  | 'blockchain'
  | 'festival'
  | 'rural'
  | 'web';

export type HighlightTone = 'amber' | 'cyan' | 'emerald';

export interface OverviewSegment {
  text: string;
  tone?: HighlightTone;
}

export interface OverviewBullet {
  label: string;
  text: string;
  tone: HighlightTone;
}

export interface HighlightChip {
  label: string;
  tone: HighlightTone;
}

export interface ThemedSlidePlate {
  id: string;
  figureLabel: string;
  headline: string;
  subline: string;
  motif: SlideMotif;
  palette: {
    sky: string;
    paper: string;
    ink: string;
    accent: string;
  };
}

export interface SubEventDetail {
  name: string;
  schedule: string;
  tone: HighlightTone;
  summary: string;
}

export interface PhotoCaption {
  title: string;
  subtitle: string;
}

export interface ArchiveEvent {
  id: string;
  eventNumber: number;
  title: string;
  categoryBadge: string;
  categoryTone: HighlightTone;
  meta: string;
  dateVenue: string;
  dateBadge: string;
  resourcePersons: string;
  speakerBadge: string;
  organizingCommittee?: string;
  committeeBadge?: string;
  prizePool?: string;
  description: string;
  overviewSegments: OverviewSegment[];
  overviewBullets: OverviewBullet[];
  highlightChips: HighlightChip[];
  subEvents?: SubEventDetail[];
  /**
   * Paste real image URLs (e.g. '/photos/edxtra-1.jpg') or base64 data URLs here
   * to display them in this event's slideshow.
   */
  photos: string[];
  photoCaptions?: PhotoCaption[];
  defaultSlides: ThemedSlidePlate[];
}

export interface YearArchive {
  year: string;
  editionTitle: string;
  institution: string;
  summary: string;
  events: ArchiveEvent[];
}

const s = (text: string, tone?: HighlightTone): OverviewSegment =>
  tone ? { text, tone } : { text };

function buildThemedPlates(
  eventId: string,
  title: string,
  meta: string,
  motif: SlideMotif,
  palette: ThemedSlidePlate['palette'],
  captions: [string, string, string]
): ThemedSlidePlate[] {
  return [
    {
      id: `${eventId}-plate-1`,
      figureLabel: 'Plate I · Opening Folio',
      headline: title,
      subline: captions[0],
      motif,
      palette,
    },
    {
      id: `${eventId}-plate-2`,
      figureLabel: 'Plate II · Session Record',
      headline: captions[1],
      subline: meta,
      motif,
      palette,
    },
    {
      id: `${eventId}-plate-3`,
      figureLabel: 'Plate III · Chapter Chronicle',
      headline: captions[2],
      subline: 'IEEE Education Society · Sri Sai Ram Engineering College',
      motif,
      palette,
    },
  ];
}

export const ARCHIVE_DATA: Record<string, YearArchive> = {
  '2022': {
    year: '2022',
    editionTitle: 'Forest Edition',
    institution: 'Sri Sai Ram Engineering College',
    summary:
      'Inaugural chapter year marked by Dr. A. Manuel Castro’s keynote, Technovacion 2022, IEEE YESIST12 2022, IEEE Xtreme 16.0, E-Spire, and chapter conclaves.',
    events: [
      {
        id: '2022-event-1',
        eventNumber: 1,
        title: 'Inauguration of IEEE Education Society Student Branch Chapter',
        categoryBadge: 'Flagship Milestone',
        categoryTone: 'amber',
        meta: 'April 21, 2022 (2:30 PM) · Beta Hall · Resource Person: Dr. Manuel Castro',
        dateBadge: 'April 21, 2022 · 2:30 PM',
        dateVenue: 'Beta Hall, Sri Sai Ram Engineering College (Hybrid Live Session)',
        speakerBadge: 'Keynote Speaker',
        resourcePersons:
          'Dr. A. Manuel Castro (UNED Spain · Emeritus President, IEEE Education Society)',
        committeeBadge: 'Founding Leadership & Office Bearers',
        organizingCommittee:
          'Dr. S. Sankari (Chapter Advisor), Dr. S. Brindha (SEC IEEE SB Counsellor), Dr. T. Sheela (Dean Networking & HOD/IT), Dr. K. Porkumaran (Principal), Shri. Sai Prakash Leo Muthu (Chairman & CEO) · Student Bearers led by P. Hemanth & Parvathi Priya Nandana K M',
        description:
          'Official inaugural ceremony establishing the IEEE Education Society Student Branch Chapter at Beta Hall, featuring Dr. A. Manuel Castro’s keynote webinar "Adapted Education for all: The long way from Distance/Online through Pandemic".',
        overviewSegments: [
          s('Official '),
          s('inaugural ceremony', 'amber'),
          s(' establishing the '),
          s('IEEE Education Society Student Branch Chapter', 'amber'),
          s(' at Beta Hall, anchored by '),
          s('Dr. A. Manuel Castro’s', 'cyan'),
          s(' keynote webinar on '),
          s('Adapted Education for all: From Distance/Online through Pandemic', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Keynote Address',
            text: 'Virtual address by Dr. Manuel Castro (UNED, Spain) on resilient post-pandemic engineering education.',
            tone: 'cyan',
          },
          {
            label: 'Chapter Charter',
            text: 'Induction of founding office bearers led by Chairman P. Hemanth under advisor Dr. S. Sankari.',
            tone: 'amber',
          },
          {
            label: 'SDG Alignment',
            text: 'Advancing SDG 4 (Quality Education) & SDG 9 across undergraduate technical communities.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'Founding Charter · Beta Hall', tone: 'amber' },
          { label: 'Adapted Education Webinar', tone: 'cyan' },
          { label: 'SDG 4 & SDG 9', tone: 'emerald' },
        ],
        photos: [
          '/photos/2022-inauguration/01-inaugural-poster.jpg',
          '/photos/2022-inauguration/02-auditorium-audience.jpg',
          '/photos/2022-inauguration/03-opening-invocation.jpg',
          '/photos/2022-inauguration/04-stage-briefing.jpg',
          '/photos/2022-inauguration/05-panel-live-keynote.jpg',
        ],
        photoCaptions: [
          {
            title: 'Official Inauguration Invitation Poster',
            subtitle:
              'Webinar: "Adapted Education for all: The long way from Distance/Online through Pandemic" · Dr. Manuel Castro',
          },
          {
            title: 'Beta Hall Student & Faculty Assembly',
            subtitle:
              'Students gathered in Beta Hall for the founding IEEE Education Society SBC inauguration · April 21, 2022',
          },
          {
            title: 'Opening Prayer & Office Bearer Invocation',
            subtitle:
              'Chapter Advisor Dr. S. Sankari with founding student office bearers opening the inaugural ceremony',
          },
          {
            title: 'Stage Address & Technical Coordination',
            subtitle:
              'Dr. S. Sankari addressing the audience alongside hybrid AV & Zoom broadcast coordination',
          },
          {
            title: 'Faculty Panel & Live Keynote with Dr. Manuel Castro',
            subtitle:
              'IEEE Education Society Organizational Chart & live virtual keynote session with the faculty panel',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2022-event-1',
          'Inauguration of IEEE Education Society Student Branch Chapter',
          'April 21, 2022 · Resource Person: Dr. A. Manuel Castro',
          'keynote',
          { sky: '#e6ebd8', paper: '#f5efd8', ink: '#1d2116', accent: '#245232' },
          [
            'Ceremonial Lamp Lighting & Chapter Charter Presentation',
            'Keynote on Engineering Education Innovation by Dr. A. Manuel Castro',
            'Inaugural Cohort of Student Members & Faculty Advisors',
          ]
        ),
      },
      {
        id: '2022-event-2',
        eventNumber: 2,
        title: 'Technovacion 2022',
        categoryBadge: '3-Day Innovation Showcase',
        categoryTone: 'amber',
        meta: 'May 16–18, 2022 · Resource Persons: Dr. S. Sankari & Dr. Soma Prathibha',
        dateBadge: 'May 16–18, 2022',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Faculty Mentors',
        resourcePersons: 'Dr. S. Sankari & Dr. Soma Prathibha',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Three-day technical innovation showcase encouraging engineering students to design practical solutions and present collaborative prototypes under faculty mentorship.',
        overviewSegments: [
          s('A '),
          s('three-day technical innovation showcase', 'amber'),
          s(' empowering student teams to architect '),
          s('collaborative prototypes', 'cyan'),
          s(' and practical '),
          s('real-world engineering solutions', 'emerald'),
          s(' under faculty mentorship.'),
        ],
        overviewBullets: [
          {
            label: 'Prototype Sprint',
            text: 'Three consecutive days of ideation, hardware/software design, and live demos.',
            tone: 'amber',
          },
          {
            label: 'Mentored Reviews',
            text: 'Technical architecture feedback from Dr. S. Sankari and Dr. Soma Prathibha.',
            tone: 'cyan',
          },
          {
            label: 'Impact Focus',
            text: 'Solutions evaluated for practical usability and sustainable campus/community benefit.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: '3-Day Showcase', tone: 'amber' },
          { label: 'Prototype Engineering', tone: 'cyan' },
          { label: 'Collaborative Solutions', tone: 'emerald' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2022-event-2',
          'Technovacion 2022',
          'May 16–18, 2022 · Resource Persons: Dr. S. Sankari & Dr. Soma Prathibha',
          'innovation',
          { sky: '#e4ead9', paper: '#f6f0db', ink: '#1e2217', accent: '#2e613c' },
          [
            'Three-Day Technical Innovation & Prototype Showcase',
            'Collaborative Engineering Reviews with Dr. S. Sankari & Dr. Soma Prathibha',
            'Student Design Presentations & Solution Demonstrations',
          ]
        ),
      },
      {
        id: '2022-event-3',
        eventNumber: 3,
        title: 'IEEE YESIST12 2022 (International Innovation Challenge)',
        categoryBadge: 'International Flagship',
        categoryTone: 'amber',
        meta: 'July 27–30, 2022 · International Society Flagship Event',
        dateBadge: 'July 27–30, 2022',
        dateVenue: 'International Society Flagship Event',
        speakerBadge: 'Evaluation Panel',
        resourcePersons: 'IEEE YESIST12 Jury & Faculty Mentors',
        committeeBadge: 'Coordination Team',
        organizingCommittee: 'IEEE Education Society SEC Chapter Coordination Team',
        description:
          'Participation and coordination in the international talent show and social innovation challenge, empowering students to solve real-world humanitarian and sustainability problems.',
        overviewSegments: [
          s('Active participation and coordination in the '),
          s('IEEE YESIST12 2022 International Flagship Challenge', 'amber'),
          s(', equipping student innovators to build '),
          s('applied technology prototypes', 'cyan'),
          s(' tackling '),
          s('humanitarian and sustainability problems', 'emerald'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Global Flagship',
            text: 'Cross-institutional international talent show connecting student innovators worldwide.',
            tone: 'amber',
          },
          {
            label: 'Tech Prototyping',
            text: 'Rapid engineering design iterations reviewed by international IEEE juries.',
            tone: 'cyan',
          },
          {
            label: 'Humanitarian Impact',
            text: 'Social innovation tracks focused on sustainability and inclusive community technology.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'IEEE Global Flagship', tone: 'amber' },
          { label: 'Innovation Challenge', tone: 'cyan' },
          { label: 'Sustainability & Social Tech', tone: 'emerald' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2022-event-3',
          'IEEE YESIST12 2022 (International Innovation Challenge)',
          'July 27–30, 2022 · International Society Flagship Event',
          'innovation',
          { sky: '#e7ecd8', paper: '#f7f0dc', ink: '#1e2216', accent: '#2b5b44' },
          [
            'International Talent Show & Social Innovation Tracks',
            'Humanitarian & Sustainability Prototyping Challenges',
            'Cross-Institutional Student Coordination & Showcase',
          ]
        ),
      },
      {
        id: '2022-event-4',
        eventNumber: 4,
        title: 'Current Trends in IT Industry and Startups – 2022',
        categoryBadge: 'Industry Expert Track',
        categoryTone: 'cyan',
        meta: 'August 26, 2022 · Resource Person: Mr. Gajendran Ganesapandian',
        dateBadge: 'August 26, 2022',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Industry Speaker',
        resourcePersons: 'Mr. Gajendran Ganesapandian',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Industry expert session exploring emerging software development architectures, startup ecosystems, and essential career readiness skills for engineering undergraduates.',
        overviewSegments: [
          s('Industry expert session exploring '),
          s('emerging software development architectures', 'cyan'),
          s(' and '),
          s('startup ecosystems', 'amber'),
          s(', equipping engineering undergraduates with '),
          s('career readiness skills', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Software Systems',
            text: 'Walkthrough of modern production stacks, cloud workflows, and scalable design.',
            tone: 'cyan',
          },
          {
            label: 'Startup Playbook',
            text: 'Insights into early-stage product building, agility, and entrepreneurial thinking.',
            tone: 'amber',
          },
          {
            label: 'Career Readiness',
            text: 'Actionable portfolio and technical interview preparation for engineering students.',
            tone: 'cyan',
          },
        ],
        highlightChips: [
          { label: 'Software Architectures', tone: 'cyan' },
          { label: 'Startup Ecosystems', tone: 'amber' },
          { label: 'Career Readiness', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2022-event-4',
          'Current Trends in IT Industry and Startups – 2022',
          'August 26, 2022 · Resource Person: Mr. Gajendran Ganesapandian',
          'alumni',
          { sky: '#eae8d6', paper: '#f6efd9', ink: '#211f16', accent: '#365e39' },
          [
            'Emerging Software Architectures & Startup Ecosystems',
            'Industry Insights with Mr. Gajendran Ganesapandian',
            'Undergraduate Career Readiness & Engineering Q&A',
          ]
        ),
      },
      {
        id: '2022-event-5',
        eventNumber: 5,
        title: 'IEEE Xtreme Programming Competition 16.0',
        categoryBadge: '24-Hour Global Contest',
        categoryTone: 'amber',
        meta: 'October 22–23, 2022 · Global 24-Hour Coding Contest',
        dateBadge: 'October 22–23, 2022',
        dateVenue: 'Global 24-Hour Competitive Programming Contest',
        speakerBadge: 'Proctors & Advisors',
        resourcePersons: 'IEEE Xtreme Global Proctors & Faculty Mentors',
        committeeBadge: 'Chapter Collaboration',
        organizingCommittee: 'IEEE Education Society & IEEE Student Branch Coding Cell',
        description:
          'Global competitive programming hackathon challenging student participants to solve complex algorithmic problems within a 24-hour continuous coding timeframe.',
        overviewSegments: [
          s('Global '),
          s('24-hour competitive programming marathon', 'amber'),
          s(' challenging IEEE student teams to solve '),
          s('complex algorithmic and data-structure problems', 'cyan'),
          s(' under continuous international leaderboard scoring.'),
        ],
        overviewBullets: [
          {
            label: 'Global Endurance',
            text: '24 hours of uninterrupted algorithmic coding synchronized worldwide.',
            tone: 'amber',
          },
          {
            label: 'Core Algorithms',
            text: 'Graph theory, dynamic programming, and high-efficiency optimization rounds.',
            tone: 'cyan',
          },
          {
            label: 'Team Collaboration',
            text: 'Real-time pair debugging and problem triage under strict time constraints.',
            tone: 'cyan',
          },
        ],
        highlightChips: [
          { label: '24-Hour Global Sprint', tone: 'amber' },
          { label: 'Algorithms & Problem Solving', tone: 'cyan' },
          { label: 'IEEE Student Teams', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2022-event-5',
          'IEEE Xtreme Programming Competition 16.0',
          'October 22–23, 2022 · Global 24-Hour Coding Contest',
          'hackathon',
          { sky: '#e3e9d8', paper: '#f5eed8', ink: '#1b2116', accent: '#27593a' },
          [
            '24-Hour Continuous Algorithmic Problem Solving',
            'Global IEEE Student Team Coding Sprint',
            'Endurance Debugging & Competitive Programming Strategy',
          ]
        ),
      },
      {
        id: '2022-event-6',
        eventNumber: 6,
        title: 'E-Spire (Journey with IEEE)',
        categoryBadge: 'Leadership Conclave',
        categoryTone: 'amber',
        meta: 'November 26, 2022 · Resource Person: Dr. A. Darwin Jose Raju',
        dateBadge: 'November 26, 2022',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Distinguished Speaker',
        resourcePersons: 'Dr. A. Darwin Jose Raju',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Interactive technical and leadership conclave aimed at inspiring student members to bridge academic learning with active research and professional society engagement.',
        overviewSegments: [
          s('Interactive '),
          s('technical and leadership conclave', 'amber'),
          s(' led by '),
          s('Dr. A. Darwin Jose Raju', 'cyan'),
          s(', guiding student members to bridge '),
          s('academic rigor with research & IEEE leadership', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Society Roadmap',
            text: 'Charting multi-year growth paths within IEEE technical societies and student branches.',
            tone: 'amber',
          },
          {
            label: 'Research Culture',
            text: 'Encouraging undergraduate publishing, peer review, and mentored lab initiatives.',
            tone: 'cyan',
          },
          {
            label: 'Lifelong Learning',
            text: 'Connecting classroom fundamentals with sustainable community impact.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'Journey with IEEE', tone: 'amber' },
          { label: 'Student Research', tone: 'cyan' },
          { label: 'Leadership Conclave', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2022-event-6',
          'E-Spire (Journey with IEEE)',
          'November 26, 2022 · Resource Person: Dr. A. Darwin Jose Raju',
          'keynote',
          { sky: '#e6ead7', paper: '#f5eed8', ink: '#1d2117', accent: '#28563a' },
          [
            'Technical & Leadership Conclave for Student Members',
            'Journey with IEEE Keynote by Dr. A. Darwin Jose Raju',
            'Bridging Academic Learning & Active Research Engagement',
          ]
        ),
      },
      {
        id: '2022-event-7',
        eventNumber: 7,
        title: 'Quora Quiz on Books',
        categoryBadge: 'Chapter Quiz Challenge',
        categoryTone: 'cyan',
        meta: 'December 20, 2022 · Host: Sahana K V',
        dateBadge: 'December 20, 2022',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Quiz Host',
        resourcePersons: 'Sahana K V',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Literary and general-knowledge quiz competition designed to foster reading habits, analytical reasoning, and peer community engagement among chapter members.',
        overviewSegments: [
          s('Interactive '),
          s('literary and general-knowledge quiz competition', 'cyan'),
          s(' hosted by '),
          s('Sahana K V', 'amber'),
          s(', fostering '),
          s('reading habits, analytical reasoning', 'cyan'),
          s(', and peer community engagement across the chapter.'),
        ],
        overviewBullets: [
          {
            label: 'Literary Inquiry',
            text: 'Curated rounds spanning classic literature, science writing, and technology history.',
            tone: 'cyan',
          },
          {
            label: 'Peer Engagement',
            text: 'Year-end community gathering strengthening cross-batch chapter camaraderie.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Literary & GK Quiz', tone: 'cyan' },
          { label: 'Analytical Reasoning', tone: 'cyan' },
          { label: 'Community Culture', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2022-event-7',
          'Quora Quiz on Books',
          'December 20, 2022 · Host: Sahana K V',
          'quiz',
          { sky: '#ebe7d5', paper: '#f7efd9', ink: '#221e16', accent: '#3a5d34' },
          [
            'Literary & General-Knowledge Chapter Challenge',
            'Interactive Quiz Rounds Hosted by Sahana K V',
            'Analytical Reasoning & Peer Community Engagement',
          ]
        ),
      },
    ],
  },
  '2023': {
    year: '2023',
    editionTitle: 'Navy Edition',
    institution: 'Sri Sai Ram Engineering College',
    summary:
      'Ten standalone chapter sessions including Quora Quiz on Puzzlers, Data Science workshops, IMPACT Talks 1.0 & 2.0, AI Seminar, 21st Century Learning & NEP Webinars, and Blockchain Expert Talk.',
    events: [
      {
        id: '2023-event-1',
        eventNumber: 1,
        title: 'Quora Quiz on Puzzlers',
        categoryBadge: 'Logical Reasoning Track',
        categoryTone: 'cyan',
        meta: 'February 2, 2023 · Host: Sahana K V',
        dateBadge: 'February 2, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Quiz Host',
        resourcePersons: 'Sahana K V',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Brain-teaser and logical reasoning challenge designed to sharpen problem-solving agility and cross-departmental collaboration.',
        overviewSegments: [
          s('Fast-paced '),
          s('brain-teaser and logical reasoning challenge', 'cyan'),
          s(' hosted by '),
          s('Sahana K V', 'amber'),
          s(', engineered to sharpen '),
          s('analytical agility', 'cyan'),
          s(' and cross-departmental teamwork.'),
        ],
        overviewBullets: [
          {
            label: 'Logic Puzzles',
            text: 'Pattern deduction, lateral-thinking riddles, and rapid-response rounds.',
            tone: 'cyan',
          },
          {
            label: 'Cross-Departmental',
            text: 'Brought together mixed undergraduate teams across engineering branches.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Logical Reasoning', tone: 'cyan' },
          { label: 'Problem-Solving Agility', tone: 'cyan' },
          { label: 'Peer Collaboration', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-1',
          'Quora Quiz on Puzzlers',
          'February 2, 2023 · Host: Sahana K V',
          'quiz',
          { sky: '#e1e5ec', paper: '#f5eedb', ink: '#171d29', accent: '#233b66' },
          [
            'Cross-Departmental Logical Reasoning Challenge',
            'Rapid-Fire Brain Teasers Hosted by Sahana K V',
            'Collaborative Problem-Solving & Finalists Round',
          ]
        ),
      },
      {
        id: '2023-event-2',
        eventNumber: 2,
        title: 'Hands-on Workshop on Data Science Basics (Sessions 1–3)',
        categoryBadge: '3-Session Workshop',
        categoryTone: 'cyan',
        meta: 'June 10, 17 & 25, 2023 · Resource Person: Ms. Dharshini S',
        dateBadge: 'June 10, 17 & 25, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Workshop Instructor',
        resourcePersons: 'Ms. Dharshini S',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Multi-session summer workshop led by Ms. Dharshini S guiding students through Python data workflows, exploratory analysis, and statistical modeling across three structured weekend sessions.',
        overviewSegments: [
          s('Practical summer workshop led by '),
          s('Ms. Dharshini S', 'cyan'),
          s(' introducing students to '),
          s('data preprocessing, exploratory analysis, and Python workflows', 'cyan'),
          s(' across '),
          s('three structured weekend sessions', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Core Stack',
            text: 'Hands-on exercises in Python, tabular data cleaning, and statistical summaries.',
            tone: 'cyan',
          },
          {
            label: 'Progressive Cadence',
            text: 'Three cumulative sessions structured below from initial setup through applied analysis.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Python Data Workflows', tone: 'cyan' },
          { label: '3 Weekend Sessions', tone: 'amber' },
          { label: 'Statistical Foundations', tone: 'cyan' },
        ],
        subEvents: [
          {
            name: 'Session 1: Data Preprocessing & Python Foundations',
            schedule: 'Session 1 · June 10, 2023',
            tone: 'amber',
            summary:
              'Hands-on setup of Python data science notebooks, dataset ingestion, and cleaning workflows.',
          },
          {
            name: 'Session 2: Exploratory Data Analysis',
            schedule: 'Session 2 · June 17, 2023',
            tone: 'cyan',
            summary:
              'Visualizing feature distributions, uncovering correlations, and summarizing structural trends.',
          },
          {
            name: 'Session 3: Statistical Foundations & Applied Workflows',
            schedule: 'Session 3 · June 25, 2023',
            tone: 'cyan',
            summary:
              'Statistical inference basics and end-to-end guided data science exercises.',
          },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-2',
          'Hands-on Workshop on Data Science Basics (Sessions 1–3)',
          'June 10, 17 & 25, 2023 · Resource Person: Ms. Dharshini S',
          'workshop',
          { sky: '#dfe5ee', paper: '#f4edda', ink: '#181e2b', accent: '#1f3d6e' },
          [
            'Session 1 (June 10): Data Preprocessing & Python Setup',
            'Session 2 (June 17): Exploratory Analysis with Ms. Dharshini S',
            'Session 3 (June 25): Statistical Foundations & Applied Workflows',
          ]
        ),
      },
      {
        id: '2023-event-3',
        eventNumber: 3,
        title: 'IMPACT Talk 1.0 – IEEE Funding Opportunities',
        categoryBadge: 'Mentorship & Grants',
        categoryTone: 'amber',
        meta: 'August 5, 2023 · Resource Person: Mr. Chidambara Raja G',
        dateBadge: 'August 5, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Guest Practitioner',
        resourcePersons: 'Mr. Chidambara Raja G',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Chapter',
        description:
          'Expert mentorship session connecting students with practitioners to share strategies for securing IEEE student project funding and grants.',
        overviewSegments: [
          s('Mentorship session with '),
          s('Mr. Chidambara Raja G', 'cyan'),
          s(' unpacking practical strategies for securing '),
          s('IEEE student project funding and competitive grants', 'amber'),
          s(' for campus engineering initiatives.'),
        ],
        overviewBullets: [
          {
            label: 'Grant Strategy',
            text: 'Step-by-step guidance on writing winning IEEE humanitarian and technical project proposals.',
            tone: 'amber',
          },
          {
            label: 'Practitioner Q&A',
            text: 'Direct budget planning and review criteria tips for student teams.',
            tone: 'cyan',
          },
        ],
        highlightChips: [
          { label: 'IEEE Project Grants', tone: 'amber' },
          { label: 'Proposal Writing', tone: 'cyan' },
          { label: 'IMPACT Series 1.0', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-3',
          'IMPACT Talk 1.0 – IEEE Funding Opportunities',
          'August 5, 2023 · Resource Person: Mr. Chidambara Raja G',
          'alumni',
          { sky: '#e2e6ed', paper: '#f5eedb', ink: '#19202c', accent: '#264375' },
          [
            'Strategies for Securing IEEE Student Project Grants',
            'Grant Proposal Mentorship by Mr. Chidambara Raja G',
            'Student Project Funding Pathways & Q&A',
          ]
        ),
      },
      {
        id: '2023-event-4',
        eventNumber: 4,
        title: 'IMPACT Talk 2.0 – Exploring IEEE Initiatives',
        categoryBadge: 'Alumni Mentorship',
        categoryTone: 'cyan',
        meta: 'August 12, 2023 · Resource Person: Mr. Niranjan Kumar S',
        dateBadge: 'August 12, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Alumni Mentor',
        resourcePersons: 'Mr. Niranjan Kumar S',
        committeeBadge: 'Mentorship Cell',
        organizingCommittee: 'IEEE Education Society SEC Chapter & Alumni Mentorship Cell',
        description:
          'Alumni mentorship talk guiding students on leveraging IEEE student membership initiatives, global networking, and professional growth.',
        overviewSegments: [
          s('Alumni mentorship session featuring '),
          s('Mr. Niranjan Kumar S', 'cyan'),
          s(' in collaboration with the '),
          s('Alumni Mentorship Cell', 'amber'),
          s(', guiding students on leveraging '),
          s('IEEE initiatives and global networking', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Global Networking',
            text: 'Navigating IEEE technical councils, special interest groups, and international conferences.',
            tone: 'cyan',
          },
          {
            label: 'Alumni Perspective',
            text: 'Translating student branch volunteering into career differentiation.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Alumni Mentorship', tone: 'amber' },
          { label: 'Global IEEE Initiatives', tone: 'cyan' },
          { label: 'IMPACT Series 2.0', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-4',
          'IMPACT Talk 2.0 – Exploring IEEE Initiatives',
          'August 12, 2023 · Resource Person: Mr. Niranjan Kumar S',
          'alumni',
          { sky: '#dfe6ef', paper: '#f5eedb', ink: '#181f2c', accent: '#214070' },
          [
            'Leveraging Global IEEE Student Membership Initiatives',
            'Alumni Mentorship Session by Mr. Niranjan Kumar S',
            'Global Networking & Career Acceleration Pathways',
          ]
        ),
      },
      {
        id: '2023-event-5',
        eventNumber: 5,
        title: 'Hands-on Workshop on Data Science (Fall Session)',
        categoryBadge: 'Technical Workshop',
        categoryTone: 'cyan',
        meta: 'September 13, 2023 · Resource Person: Ms. Dharshini S',
        dateBadge: 'September 13, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Workshop Instructor',
        resourcePersons: 'Ms. Dharshini S',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Practical follow-up workshop session covering advanced data manipulation, feature handling, and data science implementation techniques.',
        overviewSegments: [
          s('Applied follow-up lab led by '),
          s('Ms. Dharshini S', 'cyan'),
          s(' focusing on '),
          s('advanced data manipulation, feature engineering', 'cyan'),
          s(', and end-to-end '),
          s('data science implementation', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Feature Engineering',
            text: 'Encoding, scaling, and handling missing or skewed real-world datasets.',
            tone: 'cyan',
          },
          {
            label: 'Cohort Progression',
            text: 'Built directly atop the June Data Science Basics curriculum.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Feature Handling', tone: 'cyan' },
          { label: 'Applied Data Science', tone: 'cyan' },
          { label: 'Fall Lab Cohort', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-5',
          'Hands-on Workshop on Data Science (Fall Session)',
          'September 13, 2023 · Resource Person: Ms. Dharshini S',
          'workshop',
          { sky: '#dde4ee', paper: '#f4edda', ink: '#171e2b', accent: '#1e3c6b' },
          [
            'Advanced Data Manipulation & Feature Engineering',
            'Hands-On Implementation Guided by Ms. Dharshini S',
            'Applied Fall Cohort Lab & Model Evaluation',
          ]
        ),
      },
      {
        id: '2023-event-6',
        eventNumber: 6,
        title: "Seminar on AI's Vital Role in the Future",
        categoryBadge: 'Distinguished AI Seminar',
        categoryTone: 'cyan',
        meta: 'September 20, 2023 · Resource Person: Dr. Nalin Sharda',
        dateBadge: 'September 20, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Distinguished Speaker',
        resourcePersons: 'Dr. Nalin Sharda',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Technical seminar examining how artificial intelligence is transforming modern higher education, academic research, and next-generation software architectures.',
        overviewSegments: [
          s('Distinguished technical seminar by '),
          s('Dr. Nalin Sharda', 'cyan'),
          s(' analyzing how '),
          s('artificial intelligence', 'cyan'),
          s(' is reshaping '),
          s('higher education, research workflows', 'emerald'),
          s(', and next-generation software systems.'),
        ],
        overviewBullets: [
          {
            label: 'AI Architectures',
            text: 'Evolution of intelligent software systems and human-in-the-loop tooling.',
            tone: 'cyan',
          },
          {
            label: 'Future Pedagogy',
            text: 'Impact of generative and analytical AI on engineering education (SDG 4).',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'Artificial Intelligence', tone: 'cyan' },
          { label: 'Research & Pedagogy', tone: 'emerald' },
          { label: 'Software Systems', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-6',
          "Seminar on AI's Vital Role in the Future",
          'September 20, 2023 · Resource Person: Dr. Nalin Sharda',
          'ai',
          { sky: '#dfe4ee', paper: '#f5eedb', ink: '#161d29', accent: '#1c396b' },
          [
            'AI Transformation in Higher Education & Pedagogy',
            'Next-Generation Software Architectures by Dr. Nalin Sharda',
            'Academic Research & Ethical AI Dialogue',
          ]
        ),
      },
      {
        id: '2023-event-7',
        eventNumber: 7,
        title: 'Webinar on 21st Century Learning Skills',
        categoryBadge: 'Academic Webinar',
        categoryTone: 'cyan',
        meta: 'September 29, 2023 · Resource Person: Dr. Ramalatha Marimuthu',
        dateBadge: 'September 29, 2023',
        dateVenue: 'Online Academic Series',
        speakerBadge: 'Keynote Educator',
        resourcePersons: 'Dr. Ramalatha Marimuthu',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Expert webinar focusing on outcome-based education, modern technical skillsets, and interdisciplinary learning paradigms for engineering undergraduates.',
        overviewSegments: [
          s('Expert webinar by '),
          s('Dr. Ramalatha Marimuthu', 'cyan'),
          s(' spotlighting '),
          s('outcome-based education (OBE)', 'emerald'),
          s(' and '),
          s('interdisciplinary technical skillsets', 'cyan'),
          s(' for modern engineering graduates.'),
        ],
        overviewBullets: [
          {
            label: 'Outcome-Based Learning',
            text: 'Aligning coursework mastery with real-world problem solving and SDG 4 goals.',
            tone: 'emerald',
          },
          {
            label: 'Modern Skillsets',
            text: 'Balancing core engineering rigor with communication and cross-domain agility.',
            tone: 'cyan',
          },
        ],
        highlightChips: [
          { label: '21st Century Skills', tone: 'cyan' },
          { label: 'Outcome-Based Education', tone: 'emerald' },
          { label: 'Interdisciplinary Learning', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-7',
          'Webinar on 21st Century Learning Skills',
          'September 29, 2023 · Resource Person: Dr. Ramalatha Marimuthu',
          'policy',
          { sky: '#e2e7ef', paper: '#f6efdc', ink: '#181e29', accent: '#244173' },
          [
            'Outcome-Based Education & Core Competencies',
            'Keynote Webinar by Dr. Ramalatha Marimuthu',
            'Interdisciplinary Learning for Engineering Undergraduates',
          ]
        ),
      },
      {
        id: '2023-event-8',
        eventNumber: 8,
        title: 'Webinar on Data Science Fundamentals',
        categoryBadge: 'Virtual Technical Track',
        categoryTone: 'cyan',
        meta: 'October 7, 2023 · Virtual Technical Session',
        dateBadge: 'October 7, 2023',
        dateVenue: 'Online Technical Session',
        speakerBadge: 'Technical Mentors',
        resourcePersons: 'IEEE Education Society Data Science Mentors',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Foundational virtual session covering core principles of data analytics, machine learning pipelines, and data-driven problem solving.',
        overviewSegments: [
          s('Foundational virtual session introducing '),
          s('data analytics principles', 'cyan'),
          s(', structured '),
          s('machine learning pipelines', 'cyan'),
          s(', and end-to-end data-driven decision workflows.'),
        ],
        overviewBullets: [
          {
            label: 'ML Pipeline Basics',
            text: 'From raw data collection and cleaning through baseline predictive evaluation.',
            tone: 'cyan',
          },
          {
            label: 'Open Access',
            text: 'Virtual format enabling broad first- and second-year student participation.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Data Analytics', tone: 'cyan' },
          { label: 'ML Pipelines', tone: 'cyan' },
          { label: 'Virtual Workshop', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-8',
          'Webinar on Data Science Fundamentals',
          'October 7, 2023 · Virtual Technical Session',
          'workshop',
          { sky: '#dfe5ee', paper: '#f5eedb', ink: '#171d29', accent: '#203e6f' },
          [
            'Core Principles of Data Analytics & Pipelines',
            'Machine Learning Foundations & Workflow Walkthrough',
            'Data-Driven Problem Solving for Student Members',
          ]
        ),
      },
      {
        id: '2023-event-9',
        eventNumber: 9,
        title: 'Webinar on National Education Policy (NEP)',
        categoryBadge: 'Education Policy Track',
        categoryTone: 'emerald',
        meta: 'November 16, 2023 · Resource Person: Dr. Prashant R. Nair',
        dateBadge: 'November 16, 2023',
        dateVenue: 'Online Academic Series',
        speakerBadge: 'Policy Speaker',
        resourcePersons: 'Dr. Prashant R. Nair',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          "Academic webinar exploring higher education reforms, multidisciplinary curriculum frameworks, and institutional alignment with India's National Education Policy.",
        overviewSegments: [
          s('Academic webinar by '),
          s('Dr. Prashant R. Nair', 'cyan'),
          s(' examining '),
          s('higher education reforms', 'emerald'),
          s(', multidisciplinary curricula, and institutional alignment with India’s '),
          s('National Education Policy (NEP)', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'NEP Frameworks',
            text: 'Flexible credit structures, holistic learning, and skill integration.',
            tone: 'amber',
          },
          {
            label: 'Quality Education',
            text: 'Strengthening institutional pathways toward SDG 4 targets.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'National Education Policy', tone: 'amber' },
          { label: 'Curriculum Reforms', tone: 'cyan' },
          { label: 'SDG 4 Alignment', tone: 'emerald' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-9',
          'Webinar on National Education Policy (NEP)',
          'November 16, 2023 · Resource Person: Dr. Prashant R. Nair',
          'policy',
          { sky: '#e1e6ee', paper: '#f6efdc', ink: '#181e2a', accent: '#233f70' },
          [
            'Higher Education Reforms & Multidisciplinary Curricula',
            'NEP Policy Frameworks with Dr. Prashant R. Nair',
            'Institutional Alignment & Academic Excellence',
          ]
        ),
      },
      {
        id: '2023-event-10',
        eventNumber: 10,
        title: 'Expert Talk on Blockchain – Cryptocurrency & Use Cases',
        categoryBadge: 'Expert Technical Talk',
        categoryTone: 'cyan',
        meta: 'November 30, 2023 · Resource Person: Dr. Thangavel Murugan',
        dateBadge: 'November 30, 2023',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Expert Speaker',
        resourcePersons: 'Dr. Thangavel Murugan',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Technical deep dive into decentralized ledgers, cryptographic security mechanisms, and real-world enterprise applications of blockchain technology.',
        overviewSegments: [
          s('Technical deep dive by '),
          s('Dr. Thangavel Murugan', 'cyan'),
          s(' into '),
          s('decentralized ledgers, cryptographic security', 'cyan'),
          s(', and real-world '),
          s('enterprise blockchain applications', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Cryptography & Consensus',
            text: 'Immutability proofs, distributed consensus protocols, and threat models.',
            tone: 'cyan',
          },
          {
            label: 'Enterprise Use Cases',
            text: 'Applications spanning supply chain traceability, digital credentials, and FinTech.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Distributed Ledgers', tone: 'cyan' },
          { label: 'Cryptographic Security', tone: 'cyan' },
          { label: 'Enterprise Use Cases', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2023-event-10',
          'Expert Talk on Blockchain – Cryptocurrency & Use Cases',
          'November 30, 2023 · Resource Person: Dr. Thangavel Murugan',
          'blockchain',
          { sky: '#dde3ec', paper: '#f5eedb', ink: '#161c28', accent: '#1e3966' },
          [
            'Decentralized Ledger Architectures & Consensus Models',
            'Cryptographic Security Deep Dive by Dr. Thangavel Murugan',
            'Enterprise Blockchain Use Cases & Student Q&A',
          ]
        ),
      },
    ],
  },
  '2024': {
    year: '2024',
    editionTitle: 'Cognac Edition',
    institution: 'Sri Sai Ram Engineering College',
    summary:
      'Deep Learning Boot Camp, Career Compass engineering orientation, and chapter governance milestones documented in the 2023–2024 Triumph Record.',
    events: [
      {
        id: '2024-event-1',
        eventNumber: 1,
        title: 'Two Days Boot Camp on Deep Learning',
        categoryBadge: '2-Day Technical Bootcamp',
        categoryTone: 'cyan',
        meta: 'February 29 & March 1, 2024 · Sri Sai Ram Engineering College',
        dateBadge: 'Feb 29 & Mar 1, 2024',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Bootcamp Mentors',
        resourcePersons: 'IEEE Education Society Technical Mentors',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Intensive two-day practical bootcamp focusing on neural network architectures, model training, and end-to-end deep learning implementations.',
        overviewSegments: [
          s('Intensive two-day practical bootcamp focusing on '),
          s('neural network architectures', 'cyan'),
          s(', '),
          s('model training pipelines', 'cyan'),
          s(', and hands-on '),
          s('deep learning implementations', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Architecture Foundations',
            text: 'Multi-layer perceptrons, activation dynamics, and gradient optimization.',
            tone: 'cyan',
          },
          {
            label: 'Hands-On Labs',
            text: 'Split across two focused daily tracks detailed in the module cards below.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Neural Networks', tone: 'cyan' },
          { label: 'Model Training', tone: 'cyan' },
          { label: '2-Day Intensive', tone: 'amber' },
        ],
        subEvents: [
          {
            name: 'Day 1: Neural Network Architectures',
            schedule: 'Day 1 · Feb 29, 2024',
            tone: 'amber',
            summary:
              'Perceptrons, backpropagation mechanics, and foundational deep network layer design.',
          },
          {
            name: 'Day 2: Model Training & Implementations',
            schedule: 'Day 2 · Mar 1, 2024',
            tone: 'cyan',
            summary:
              'Training pipelines, optimization tuning, and hands-on deep learning project builds.',
          },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2024-event-1',
          'Two Days Boot Camp on Deep Learning',
          'February 29 & March 1, 2024 · Sri Sai Ram Engineering College',
          'ai',
          { sky: '#efe1cf', paper: '#f7eedb', ink: '#291a10', accent: '#80411a' },
          [
            'Day 1 (Feb 29): Neural Network Architectures & Backpropagation',
            'Day 2 (Mar 1): Practical Model Training & Implementations',
            'Intensive Hands-On Deep Learning Student Cohort',
          ]
        ),
      },
      {
        id: '2024-event-2',
        eventNumber: 2,
        title: 'Career Compass',
        categoryBadge: 'Career Orientation',
        categoryTone: 'cyan',
        meta: 'April 16, 2024 · Sri Sai Ram Engineering College',
        dateBadge: 'April 16, 2024',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Career Mentors',
        resourcePersons: 'IEEE Education Society Career Mentors',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Engineering career orientation program guiding students through industry career paths, higher education opportunities, and skill development.',
        overviewSegments: [
          s('Structured '),
          s('engineering career orientation program', 'amber'),
          s(' guiding undergraduates across '),
          s('industry pathways, higher education options', 'cyan'),
          s(', and targeted technical skill roadmaps.'),
        ],
        overviewBullets: [
          {
            label: 'Industry Tracks',
            text: 'Mapping role expectations across core software, R&D, and product engineering.',
            tone: 'cyan',
          },
          {
            label: 'Higher Studies & Prep',
            text: 'Actionable timelines for graduate admissions, fellowships, and portfolio craft.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Industry Pathways', tone: 'cyan' },
          { label: 'Higher Education', tone: 'amber' },
          { label: 'Skill Roadmaps', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2024-event-2',
          'Career Compass',
          'April 16, 2024 · Sri Sai Ram Engineering College',
          'alumni',
          { sky: '#eedfc9', paper: '#f7eedb', ink: '#291a10', accent: '#85441d' },
          [
            'Engineering Career Orientation & Industry Pathways',
            'Higher Education Planning & Portfolio Readiness',
            'Targeted Technical Skill Development Roadmap',
          ]
        ),
      },
      {
        id: '2024-event-3',
        eventNumber: 3,
        title: 'Chapter Governance & Triumph Record Milestones (2023–2024)',
        categoryBadge: 'Chapter Milestone',
        categoryTone: 'amber',
        meta: 'Throughout 2024 · Sri Sai Ram Engineering College',
        dateBadge: 'Throughout 2024',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Faculty Stewardship',
        resourcePersons: 'Dr. S. Sankari & Chapter Faculty Mentors',
        committeeBadge: 'Executive Committee',
        organizingCommittee: '2023–2024 IEEE Education Society SEC Executive Committee',
        description:
          'Annual chapter governance, student enrollment expansion, and technical mentorship activities compiled in the official 2023–2024 Triumph Record.',
        overviewSegments: [
          s('Consolidation of '),
          s('annual chapter governance', 'amber'),
          s(', student enrollment expansion, and '),
          s('peer technical mentorship circles', 'cyan'),
          s(' documented in the official '),
          s('2023–2024 Triumph Record', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Triumph Record',
            text: 'Formal archival compilation of chapter metrics, events, and student recognitions.',
            tone: 'amber',
          },
          {
            label: 'Mentorship Circles',
            text: 'Sustained peer-led study groups supporting academic and project continuity.',
            tone: 'cyan',
          },
        ],
        highlightChips: [
          { label: '2023–2024 Triumph Record', tone: 'amber' },
          { label: 'Chapter Governance', tone: 'amber' },
          { label: 'Mentorship Circles', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2024-event-3',
          'Chapter Governance & Triumph Record Milestones (2023–2024)',
          'Throughout 2024 · Sri Sai Ram Engineering College',
          'charter',
          { sky: '#efe1cf', paper: '#f7eedb', ink: '#291a10', accent: '#80411a' },
          [
            'Annual Chapter Governance & Institutional Stewardship',
            'Student Enrollment Expansion & Peer Mentorship Circles',
            'Official 2023–2024 Triumph Record Documentation',
          ]
        ),
      },
    ],
  },
  '2025': {
    year: '2025',
    editionTitle: 'Royal Purple Edition',
    institution: 'Sri Sai Ram Engineering College',
    summary:
      'Executive committee transition and membership expansion preparing the chapter for flagship hackathons and immersive field programs.',
    events: [
      {
        id: '2025-event-1',
        eventNumber: 1,
        title: 'New Membership Drive & Executive Committee Transition',
        categoryBadge: 'Leadership Transition',
        categoryTone: 'amber',
        meta: 'August – September 2025 · Sri Sai Ram Engineering College',
        dateBadge: 'Aug – Sep 2025',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Advisory & Office Bearers',
        resourcePersons: 'Dr. S. Sankari & Incoming Executive Office Bearers',
        committeeBadge: 'Incoming Leadership',
        organizingCommittee: '2025–2026 IEEE Education Society SEC Office Bearers',
        description:
          'Onboarding of the 2025–2026 student executive committee and annual membership recruitment to expand experiential workshops, hackathons, and community outreach.',
        overviewSegments: [
          s('Strategic onboarding of the '),
          s('2025–2026 student executive committee', 'amber'),
          s(' alongside a campus-wide membership drive expanding '),
          s('experiential workshops, hackathons', 'cyan'),
          s(', and '),
          s('community outreach', 'emerald'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Office Bearers Induction',
            text: 'Leadership handover establishing operational teams for 2025–2026.',
            tone: 'amber',
          },
          {
            label: 'Program Pipeline',
            text: 'Laid the groundwork for EDXTRA, EDUVERSE 2.0, SIRD Immersion, and EdSpark.',
            tone: 'cyan',
          },
          {
            label: 'Community Outreach',
            text: 'Expanded first-year onboarding aligned with inclusive education (SDG 4).',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: '2025–2026 ExCom', tone: 'amber' },
          { label: 'Membership Recruitment', tone: 'cyan' },
          { label: 'SDG 4 Outreach', tone: 'emerald' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2025-event-1',
          'New Membership Drive & Executive Committee Transition',
          'August – September 2025 · Sri Sai Ram Engineering College',
          'keynote',
          { sky: '#eadff0', paper: '#f6eedc', ink: '#23162b', accent: '#56276e' },
          [
            '2025–2026 Student Executive Committee Onboarding',
            'Campus-Wide Annual Membership Recruitment Drive',
            'Roadmap for Experiential Workshops & Hackathons',
          ]
        ),
      },
    ],
  },
  '2026': {
    year: '2026',
    editionTitle: 'Teal Edition',
    institution: 'Sri Sai Ram Engineering College',
    summary:
      'Landmark chapter season featuring EDXTRA 2026 Hackathon, EDUVERSE Extravaganza 2.0 (7 sub-competitions), SIRD Immersion Program, and EdSpark 1.0 (2 modules).',
    events: [
      {
        id: '2026-event-1',
        eventNumber: 1,
        title: 'EDXTRA 2026 Hackathon',
        categoryBadge: 'SDG Sustainability Hackathon',
        categoryTone: 'emerald',
        meta: 'March 16, 2026 · Apple Hall, Dept. of IT · Resource Persons: Rajesh Bhoopalan & Vigneshwara K',
        dateBadge: 'March 16, 2026',
        dateVenue: 'Apple Hall, Dept. of IT, Sri Sai Ram Engineering College',
        speakerBadge: 'Industry & Incubator Jury',
        resourcePersons:
          'Rajesh Bhoopalan (Oracle ERP Consultant) & Vigneshwara K (R&D Executive, Sairam Techno Incubator)',
        committeeBadge: 'Organizing Team',
        organizingCommittee:
          'IEEE Education Society SEC Chapter & Department of IT Coordinators',
        description:
          'Full-day hackathon themed "Innovating for a Sustainable Future" aligned with UN Sustainable Development Goals (SDG 4 Quality Education, SDG 9 Industry & Innovation, SDG 12 Responsible Consumption), where teams of 3–4 built real-time sustainable prototypes.',
        overviewSegments: [
          s('Full-day sprint themed '),
          s('“Innovating for a Sustainable Future”', 'emerald'),
          s(', where teams of 3–4 engineered '),
          s('real-time software & hardware prototypes', 'cyan'),
          s(' mentored by '),
          s('Rajesh Bhoopalan & Vigneshwara K', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'UN SDG Targets',
            text: 'Problem statements anchored in SDG 4 (Quality Education), SDG 9 (Innovation), and SDG 12 (Responsible Consumption).',
            tone: 'emerald',
          },
          {
            label: 'Rapid Prototyping',
            text: 'Teams built and pitched functional prototypes inside Apple Hall within one day.',
            tone: 'cyan',
          },
          {
            label: 'Expert Evaluation',
            text: 'Mentoring from Oracle ERP and Sairam Techno Incubator R&D leadership.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'SDG 4 · SDG 9 · SDG 12', tone: 'emerald' },
          { label: 'Real-Time Prototypes', tone: 'cyan' },
          { label: 'Sairam Techno Incubator', tone: 'amber' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2026-event-1',
          'EDXTRA 2026 Hackathon',
          'March 16, 2026 · Apple Hall, Dept. of IT',
          'hackathon',
          { sky: '#dce9ea', paper: '#f5eedb', ink: '#142428', accent: '#165a63' },
          [
            'Innovating for a Sustainable Future at Apple Hall',
            'UN SDGs 4, 9 & 12 Real-Time Prototyping by Teams of 3–4',
            'Mentored by Rajesh Bhoopalan & Vigneshwara K',
          ]
        ),
      },
      {
        id: '2026-event-2',
        eventNumber: 2,
        title: 'EDUVERSE Extravaganza 2.0 (Nationwide Mega-Festival & 7 Sub-Competitions)',
        categoryBadge: 'Nationwide Flagship · ₹40,000 Pool',
        categoryTone: 'amber',
        meta: 'August 13–14, 2026 · Sri Sai Ram Engineering College · Prize Pool: ₹40,000',
        dateBadge: 'August 13–14, 2026',
        dateVenue: 'Sri Sai Ram Engineering College',
        prizePool: '₹40,000',
        speakerBadge: 'Key Speakers & Jury',
        resourcePersons:
          'Dr. S. Sankari, Dr. J. Raja, Dr. M. Suresh Kumar, Dr. Abhishek Mahesh Appaji & Mr. Balaji Rajendran',
        committeeBadge: 'Industry Partners',
        organizingCommittee:
          'IEEE Education Society SEC Chapter (in association with Softrate & The CorporateWorms)',
        description:
          'Nationwide two-day tech and talent festival hosted in association with Softrate & The CorporateWorms featuring a ₹40,000 prize pool across seven flagship technical, entrepreneurial, and career competitions.',
        overviewSegments: [
          s('Nationwide two-day tech and talent mega-festival hosted in association with '),
          s('Softrate & The CorporateWorms', 'amber'),
          s(', uniting '),
          s('prototyping, cybersecurity, startup pitching, and placement tracks', 'cyan'),
          s(' with a '),
          s('₹40,000 prize pool', 'amber'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Collaborating Partners',
            text: 'Co-hosted with Softrate & The CorporateWorms alongside five distinguished keynote speakers.',
            tone: 'amber',
          },
          {
            label: 'Two-Day Structure',
            text: 'Spans 3 technical innovation events on Day 1 (Aug 13) and 4 strategy/career challenges on Day 2 (Aug 14).',
            tone: 'cyan',
          },
          {
            label: 'All 7 Sub-Events Below',
            text: 'Explore each individual competition card directly below for schedule and track details.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'Softrate & The CorporateWorms', tone: 'amber' },
          { label: '₹40,000 Prize Pool', tone: 'amber' },
          { label: '7 Flagship Tracks', tone: 'cyan' },
        ],
        subEvents: [
          {
            name: 'ProtoBoot',
            schedule: 'Day 1 · Aug 13',
            tone: 'amber',
            summary: 'Prototype exhibition and hardware/software display.',
          },
          {
            name: 'KryptoWar',
            schedule: 'Day 1 · Aug 13',
            tone: 'amber',
            summary: 'Cybersecurity and cryptographic challenge.',
          },
          {
            name: 'Pitch Sprint',
            schedule: 'Day 1 · Aug 13',
            tone: 'amber',
            summary: 'Innovation pitching and business idea presentation.',
          },
          {
            name: 'Tight Corner + Pick Your Poison',
            schedule: 'Day 2 · Aug 14',
            tone: 'cyan',
            summary: 'Strategy and analytical reasoning challenge.',
          },
          {
            name: 'ElevateU',
            schedule: 'Day 2 · Aug 14',
            tone: 'cyan',
            summary: 'Professional development and career showcase.',
          },
          {
            name: 'HireQuest',
            schedule: 'Day 2 · Aug 14',
            tone: 'cyan',
            summary: 'Placement simulation and mock job interview challenge.',
          },
          {
            name: 'EduTech Trivia',
            schedule: 'Day 2 · Aug 14',
            tone: 'cyan',
            summary: 'Technical domain and engineering general knowledge quiz.',
          },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2026-event-2',
          'EDUVERSE Extravaganza 2.0',
          'August 13–14, 2026 · Prize Pool: ₹40,000',
          'festival',
          { sky: '#ddebec', paper: '#f6efdc', ink: '#142529', accent: '#1a656f' },
          [
            'Day 1 (Aug 13): ProtoBoot, KryptoWar & Pitch Sprint',
            'Day 2 (Aug 14): Tight Corner + Pick Your Poison, ElevateU, HireQuest & EduTech Trivia',
            'In Association with Softrate & The CorporateWorms · ₹40,000 Prize Pool',
          ]
        ),
      },
      {
        id: '2026-event-3',
        eventNumber: 3,
        title: 'SIRD Immersion Program',
        categoryBadge: 'Rural Sustainability Immersion',
        categoryTone: 'emerald',
        meta: '2026 · State Institute of Rural Development (SIRD) · Target Audience: First-Year Students',
        dateBadge: '2026 Program',
        dateVenue: 'State Institute of Rural Development (SIRD)',
        speakerBadge: 'Cohort & Facilitators',
        resourcePersons: 'SIRD Field Facilitators & Faculty Mentors (First-Year Students)',
        committeeBadge: 'Immersion Team',
        organizingCommittee:
          'IEEE Education Society SEC Chapter & First-Year Immersion Coordinators',
        description:
          'Experiential field educational visit exposing first-year students to rural development, Local Sustainable Development Goals (LSDGs), sustainable governance, and community welfare (SDGs 4, 11 & 17).',
        overviewSegments: [
          s('Experiential '),
          s('field immersion at SIRD', 'emerald'),
          s(' exposing first-year engineering students to '),
          s('rural development, Local Sustainable Development Goals (LSDGs)', 'emerald'),
          s(', and civic engineering governance aligned with '),
          s('SDGs 4, 11 & 17', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Rural Governance',
            text: 'On-ground study of sustainable village infrastructure and community welfare models.',
            tone: 'emerald',
          },
          {
            label: 'First-Year Cohort',
            text: 'Early exposure connecting foundational engineering curiosity with civic problem solving.',
            tone: 'cyan',
          },
          {
            label: 'SDG Alignment',
            text: 'Directly supports SDG 4 (Education), SDG 11 (Sustainable Communities), and SDG 17 (Partnerships).',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'LSDGs & Rural Governance', tone: 'emerald' },
          { label: 'SDGs 4, 11 & 17', tone: 'emerald' },
          { label: 'First-Year Field Visit', tone: 'cyan' },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2026-event-3',
          'SIRD Immersion Program',
          '2026 · State Institute of Rural Development (SIRD)',
          'rural',
          { sky: '#dfeae6', paper: '#f6efdc', ink: '#152522', accent: '#1d6155' },
          [
            'Experiential Field Visit for First-Year Students',
            'Rural Governance & Local Sustainable Development Goals (LSDGs)',
            'Community Welfare Action Aligned with SDGs 4, 11 & 17',
          ]
        ),
      },
      {
        id: '2026-event-4',
        eventNumber: 4,
        title: 'EdSpark 1.0 – Web Development & AI Workshop (2 Modules)',
        categoryBadge: '2-Day Online Workshop',
        categoryTone: 'cyan',
        meta: 'October 10–11, 2026 · Online via Google Meet · Coordinators: Lakshan M, Rifaath Fathimah S, Mythili R',
        dateBadge: 'October 10–11, 2026',
        dateVenue: 'Online via Google Meet',
        speakerBadge: 'Student Coordinators',
        resourcePersons: 'Lakshan M, Rifaath Fathimah S & Mythili R',
        committeeBadge: 'Technical Team',
        organizingCommittee: 'IEEE Education Society SEC Student Technical Team',
        description:
          'Two-day online workshop titled "Ignite Your First Website: From Zero to Modern Web Development" teaching HTML/CSS/Flexbox fundamentals and interactive JavaScript + AI-powered web tooling.',
        overviewSegments: [
          s('Two-day online hands-on workshop '),
          s('“Ignite Your First Website: From Zero to Modern Web Development”', 'amber'),
          s(', progressing from '),
          s('VS Code, HTML, CSS & Flexbox', 'cyan'),
          s(' to '),
          s('JavaScript DOM interactivity and AI-powered web tools', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Student-Led Delivery',
            text: 'Coordinated live via Google Meet by Lakshan M, Rifaath Fathimah S, and Mythili R.',
            tone: 'amber',
          },
          {
            label: 'Full Frontend Arc',
            text: 'Two sequential daily modules detailed below take learners from zero setup to interactive sites.',
            tone: 'cyan',
          },
        ],
        highlightChips: [
          { label: 'HTML5 · CSS3 · Flexbox', tone: 'cyan' },
          { label: 'JavaScript & DOM', tone: 'cyan' },
          { label: 'AI Web Tools', tone: 'amber' },
        ],
        subEvents: [
          {
            name: 'Day 1 Module: HTML, CSS, Flexbox & Mini-Website',
            schedule: 'Day 1 · Oct 10, 2026',
            tone: 'amber',
            summary:
              'Introduction to web development, VS Code environment setup, HTML structure, CSS styling, Flexbox layout, and mini-website development.',
          },
          {
            name: 'Day 2 Module: JavaScript, DOM & AI Web Tools',
            schedule: 'Day 2 · Oct 11, 2026',
            tone: 'cyan',
            summary:
              'JavaScript core concepts, DOM manipulation, building interactive websites, and introduction to AI-powered web development tools.',
          },
        ],
        photos: [],
        defaultSlides: buildThemedPlates(
          '2026-event-4',
          'EdSpark 1.0 – Web Development & AI Workshop',
          'October 10–11, 2026 · Online via Google Meet',
          'web',
          { sky: '#dce9ec', paper: '#f5eedb', ink: '#132429', accent: '#145866' },
          [
            'Day 1 Module (Oct 10): VS Code, HTML, CSS, Flexbox & Mini-Website',
            'Day 2 Module (Oct 11): JavaScript, DOM & AI Web Development Tools',
            'Coordinated by Lakshan M, Rifaath Fathimah S & Mythili R',
          ]
        ),
      },
    ],
  },
};

export const YEAR_ARCHIVES = ARCHIVE_DATA;
