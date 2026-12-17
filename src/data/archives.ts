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
        photos: [
          '/photos/2022-technovacion/01-inaugural.jpeg',
          '/photos/2022-technovacion/02-chief-guest.jpeg',
          '/photos/2022-technovacion/03-dreams-to-products.jpeg',
          '/photos/2022-technovacion/04-day-1.jpeg',
          '/photos/2022-technovacion/05-day-2.jpeg',
          '/photos/2022-technovacion/06-day-3.jpeg',
          '/photos/2022-technovacion/07-session-snapshot.jpeg',
          '/photos/2022-technovacion/08-felicitation.jpeg',
          '/photos/2022-technovacion/09-valedictory.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Technovacion 2022 — Inaugural Session',
            subtitle: 'Opening ceremony of the 3-day technical innovation showcase · May 16, 2022',
          },
          {
            title: 'Technovacion 2022 — Chief Guest Address',
            subtitle: 'Distinguished guest keynote and mentoring remarks · May 16–18, 2022',
          },
          {
            title: 'Dreams to Products Showcase',
            subtitle: 'Turning student engineering concepts into working prototypes · Technovacion 2022',
          },
          {
            title: 'Day 1 — Ideation & Prototype Kickoff',
            subtitle: 'May 16, 2022 · Sri Sai Ram Engineering College',
          },
          {
            title: 'Day 2 — Collaborative Engineering Build',
            subtitle: 'May 17, 2022 · Mentored reviews with Dr. S. Sankari & Dr. Soma Prathibha',
          },
          {
            title: 'Day 3 — Final Demonstrations & Evaluation',
            subtitle: 'May 18, 2022 · Student team presentations and prototype testing',
          },
          {
            title: 'Technovacion 2022 — Session Highlights',
            subtitle: 'Participants and mentors during the innovation showcase · May 16, 2022',
          },
          {
            title: 'Felicitation Ceremony',
            subtitle: 'Honoring mentors, guests, and contributing organizers · Technovacion 2022',
          },
          {
            title: 'Valedictory Ceremony',
            subtitle: 'Closing celebration of Technovacion 2022 · May 18, 2022',
          },
        ],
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
        photos: [
          '/photos/2022-yesist12/01-yesist12.jpg',
          '/photos/2022-yesist12/02-inaugural.jpg',
          '/photos/2022-yesist12/03-inaugural-assembly.jpg',
          '/photos/2022-yesist12/04-chief-guest.jpg',
          '/photos/2022-yesist12/05-student-presentation.jpg',
          '/photos/2022-yesist12/06-img-1423.jpg',
          '/photos/2022-yesist12/07-img-1474.jpg',
          '/photos/2022-yesist12/08-img-1519.jpg',
          '/photos/2022-yesist12/09-showcase-snapshot.jpeg',
          '/photos/2022-yesist12/10-felicitation.jpg',
          '/photos/2022-yesist12/11-felicitation-2.jpg',
        ],
        photoCaptions: [
          {
            title: 'IEEE YESIST12 2022 — Flagship Overview',
            subtitle: 'International Innovation Challenge · July 27–30, 2022',
          },
          {
            title: 'IEEE YESIST12 2022 — Inaugural Ceremony',
            subtitle: 'Opening session of the international talent & social innovation track',
          },
          {
            title: 'Inaugural Assembly & Delegations',
            subtitle: 'Student teams and faculty coordinators gathered for the opening address',
          },
          {
            title: 'Chief Guest Address',
            subtitle: 'Keynote insights on humanitarian engineering and sustainable innovation',
          },
          {
            title: 'Student Prototype Presentation',
            subtitle: 'Teams pitching applied technology solutions to the IEEE YESIST12 jury',
          },
          {
            title: 'Innovation Challenge — Jury & Team Review I',
            subtitle: 'IEEE YESIST12 2022 · Evaluation & technical demonstration',
          },
          {
            title: 'Innovation Challenge — Jury & Team Review II',
            subtitle: 'IEEE YESIST12 2022 · Cross-institutional showcase',
          },
          {
            title: 'Innovation Challenge — Exhibition Highlights',
            subtitle: 'IEEE YESIST12 2022 · Student engineering prototypes',
          },
          {
            title: 'IEEE YESIST12 2022 — Chapter Coordination Snapshot',
            subtitle: 'Pre-event coordination & student showcase preparation · July 2022',
          },
          {
            title: 'Felicitation & Recognition I',
            subtitle: 'Honoring IEEE YESIST12 2022 dignitaries and evaluation panel',
          },
          {
            title: 'Felicitation & Recognition II',
            subtitle: 'Closing honors and commemorative moments · IEEE YESIST12 2022',
          },
        ],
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
        photos: [
          '/photos/2022-current-trends-it/01-seminar-poster.jpg',
          '/photos/2022-current-trends-it/02-industry-session-1.jpg',
          '/photos/2022-current-trends-it/03-industry-session-2.jpg',
        ],
        photoCaptions: [
          {
            title: 'Official Seminar Invitation & Poster',
            subtitle: 'Current Trends in IT Industry and Startups · August 26, 2022',
          },
          {
            title: 'Industry Expert Session — Frame I',
            subtitle: 'Mr. Gajendran Ganesapandian addressing engineering undergraduates',
          },
          {
            title: 'Industry Expert Session — Frame II',
            subtitle: 'Discussion on software architectures, startups, and career readiness',
          },
        ],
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
        photos: [
          '/photos/2022-ieeextreme-16/01-ieee-xtreme.jpeg',
          '/photos/2022-ieeextreme-16/02-sprint-072142.jpeg',
          '/photos/2022-ieeextreme-16/03-sprint-072159.jpeg',
          '/photos/2022-ieeextreme-16/04-sprint-093637.jpeg',
          '/photos/2022-ieeextreme-16/05-sprint-162719.jpeg',
          '/photos/2022-ieeextreme-16/06-sprint-165823.jpeg',
        ],
        photoCaptions: [
          {
            title: 'IEEE Xtreme 16.0 — Chapter Participation',
            subtitle: 'Global 24-Hour Competitive Programming Contest · October 22–23, 2022',
          },
          {
            title: 'Morning Kickoff & Setup (07:21)',
            subtitle: 'Teams beginning the 24-hour algorithmic programming marathon · Oct 22, 2022',
          },
          {
            title: 'Early Coding Rounds (07:21)',
            subtitle: 'Initial problem triage and collaborative coding setup · Oct 22, 2022',
          },
          {
            title: 'Mid-Morning Sprint (09:36)',
            subtitle: 'Student teams solving data-structure & optimization challenges · Oct 22, 2022',
          },
          {
            title: 'Afternoon Endurance Session (16:27)',
            subtitle: 'Sustained pair debugging under live global leaderboard scoring · Oct 22, 2022',
          },
          {
            title: 'Evening Contest Progress (16:58)',
            subtitle: 'Proctored IEEE Student Branch coding teams in action · Oct 22, 2022',
          },
        ],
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
        photos: [
          '/photos/2022-espire/01-espire-nov26.jpeg',
        ],
        photoCaptions: [
          {
            title: 'E-Spire (Journey with IEEE) — Conclave Archive',
            subtitle: 'November 26, 2022 · Resource Person: Dr. A. Darwin Jose Raju',
          },
        ],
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
        photos: [
          '/photos/2022-quora-quiz-books/01-quora-quiz-books.jpg',
        ],
        photoCaptions: [
          {
            title: 'Quora Quiz on Books — Chapter Challenge',
            subtitle: 'December 20, 2022 · Hosted by Sahana K V · Sri Sai Ram Engineering College',
          },
        ],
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
      'Nine standalone chapter sessions including Quora Quiz on Puzzlers, Data Science workshops, IMPACT Talks 1.0 & 2.0, AI Seminar, 21st Century Learning & NEP Webinars, and Blockchain Expert Talk.',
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
        photos: [
          '/photos/2023-quora-puzzlers/01-quora-puzzlers.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Quora Quiz on Puzzlers — Event Archive',
            subtitle: 'February 2, 2023 · Hosted by Sahana K V · Sri Sai Ram Engineering College',
          },
        ],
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
        photos: [
          '/photos/2023-data-science-basics/s1-01.jpg',
          '/photos/2023-data-science-basics/s1-02.jpeg',
          '/photos/2023-data-science-basics/s1-03.jpeg',
          '/photos/2023-data-science-basics/s1-04.jpeg',
          '/photos/2023-data-science-basics/s2-01.jpg',
          '/photos/2023-data-science-basics/s2-02.jpg',
          '/photos/2023-data-science-basics/s2-03.jpg',
          '/photos/2023-data-science-basics/s2-04.jpg',
          '/photos/2023-data-science-basics/s3-01.jpeg',
          '/photos/2023-data-science-basics/s3-02.jpeg',
          '/photos/2023-data-science-basics/s3-03.jpeg',
          '/photos/2023-data-science-basics/s3-04.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Session 1 — Data Preprocessing & Python Foundations (1/4)',
            subtitle: 'Session 1 · June 10, 2023 · Resource Person: Ms. Dharshini S',
          },
          {
            title: 'Session 1 — Data Preprocessing & Python Foundations (2/4)',
            subtitle: 'Session 1 · June 10, 2023 · Python notebook setup & dataset ingestion',
          },
          {
            title: 'Session 1 — Data Preprocessing & Python Foundations (3/4)',
            subtitle: 'Session 1 · June 10, 2023 · Hands-on tabular data cleaning lab',
          },
          {
            title: 'Session 1 — Data Preprocessing & Python Foundations (4/4)',
            subtitle: 'Session 1 · June 10, 2023 · Guided student exercises',
          },
          {
            title: 'Session 2 — Exploratory Data Analysis (1/4)',
            subtitle: 'Session 2 · June 17, 2023 · Resource Person: Ms. Dharshini S',
          },
          {
            title: 'Session 2 — Exploratory Data Analysis (2/4)',
            subtitle: 'Session 2 · June 17, 2023 · Visualizing feature distributions & trends',
          },
          {
            title: 'Session 2 — Exploratory Data Analysis (3/4)',
            subtitle: 'Session 2 · June 17, 2023 · Correlation analysis & lab walkthrough',
          },
          {
            title: 'Session 2 — Exploratory Data Analysis (4/4)',
            subtitle: 'Session 2 · June 17, 2023 · Cohort participation & Q&A',
          },
          {
            title: 'Session 3 — Statistical Foundations & Applied Workflows (1/4)',
            subtitle: 'Session 3 · June 25, 2023 · Resource Person: Ms. Dharshini S',
          },
          {
            title: 'Session 3 — Statistical Foundations & Applied Workflows (2/4)',
            subtitle: 'Session 3 · June 25, 2023 · Statistical inference & applied modeling',
          },
          {
            title: 'Session 3 — Statistical Foundations & Applied Workflows (3/4)',
            subtitle: 'Session 3 · June 25, 2023 · End-to-end guided data science lab',
          },
          {
            title: 'Session 3 — Statistical Foundations & Applied Workflows (4/4)',
            subtitle: 'Session 3 · June 25, 2023 · Workshop wrap-up & participant cohort',
          },
        ],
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
        photos: [
          '/photos/2023-impact-talk-1/01-impact-1.jpg',
          '/photos/2023-impact-talk-1/02-impact-2.jpg',
          '/photos/2023-impact-talk-1/03-impact-3.jpg',
          '/photos/2023-impact-talk-1/04-impact-4.jpeg',
        ],
        photoCaptions: [
          {
            title: 'IMPACT Talk 1.0 — Session Frame 1',
            subtitle: 'August 5, 2023 · IEEE Funding Opportunities with Mr. Chidambara Raja G',
          },
          {
            title: 'IMPACT Talk 1.0 — Session Frame 2',
            subtitle: 'August 5, 2023 · Grant proposal strategy & project planning',
          },
          {
            title: 'IMPACT Talk 1.0 — Session Frame 3',
            subtitle: 'August 5, 2023 · Practitioner mentorship & budget guidance',
          },
          {
            title: 'IMPACT Talk 1.0 — Session Frame 4',
            subtitle: 'August 5, 2023 · Student Q&A and chapter highlights',
          },
        ],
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
        photos: [
          '/photos/2023-impact-talk-2/01-impact-series-2.jpeg',
        ],
        photoCaptions: [
          {
            title: 'IMPACT Talk 2.0 — Exploring IEEE Initiatives',
            subtitle: 'August 12, 2023 · Alumni Mentor: Mr. Niranjan Kumar S',
          },
        ],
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
        photos: [
          '/photos/2023-data-science-fall/01-fall-1.jpg',
          '/photos/2023-data-science-fall/02-fall-2.jpg',
          '/photos/2023-data-science-fall/03-fall-3.jpeg',
          '/photos/2023-data-science-fall/04-fall-4.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Fall Data Science Workshop — Lab Frame 1',
            subtitle: 'September 13, 2023 · Instructor: Ms. Dharshini S',
          },
          {
            title: 'Fall Data Science Workshop — Lab Frame 2',
            subtitle: 'September 13, 2023 · Feature engineering & data manipulation',
          },
          {
            title: 'Fall Data Science Workshop — Lab Frame 3',
            subtitle: 'September 13, 2023 · Applied implementation walkthrough',
          },
          {
            title: 'Fall Data Science Workshop — Lab Frame 4',
            subtitle: 'September 13, 2023 · Fall cohort hands-on session',
          },
        ],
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
        photos: [
          '/photos/2023-ai-seminar/01-ai-seminar-1.jpeg',
          '/photos/2023-ai-seminar/02-ai-seminar-2.jpeg',
          '/photos/2023-ai-seminar/03-ai-seminar-3.jpeg',
          '/photos/2023-ai-seminar/04-ai-seminar-4.jpeg',
        ],
        photoCaptions: [
          {
            title: "Seminar on AI's Vital Role — Frame 1",
            subtitle: 'September 20, 2023 · Distinguished Speaker: Dr. Nalin Sharda',
          },
          {
            title: "Seminar on AI's Vital Role — Frame 2",
            subtitle: 'September 20, 2023 · AI in higher education & research workflows',
          },
          {
            title: "Seminar on AI's Vital Role — Frame 3",
            subtitle: 'September 20, 2023 · Next-generation intelligent software systems',
          },
          {
            title: "Seminar on AI's Vital Role — Frame 4",
            subtitle: 'September 20, 2023 · Faculty & student seminar interaction',
          },
        ],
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
        photos: [
          '/photos/2023-webinar-21st-century/01-webinar-21st-century.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Webinar on 21st Century Learning Skills',
            subtitle: 'September 29, 2023 · Keynote Educator: Dr. Ramalatha Marimuthu',
          },
        ],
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
        id: '2023-event-9',
        eventNumber: 8,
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
        photos: [
          '/photos/2023-webinar-nep/01-nep-1.jpeg',
          '/photos/2023-webinar-nep/02-nep-2.jpeg',
          '/photos/2023-webinar-nep/03-nep-3.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Webinar on National Education Policy (NEP) — Frame 1',
            subtitle: 'November 16, 2023 · Resource Person: Dr. Prashant R. Nair',
          },
          {
            title: 'Webinar on National Education Policy (NEP) — Frame 2',
            subtitle: 'November 16, 2023 · Multidisciplinary curriculum frameworks & reforms',
          },
          {
            title: 'Webinar on National Education Policy (NEP) — Frame 3',
            subtitle: 'November 16, 2023 · Academic session & participant discussion',
          },
        ],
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
        eventNumber: 9,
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
        photos: [
          '/photos/2023-blockchain-talk/01-blockchain-1.jpeg',
          '/photos/2023-blockchain-talk/02-blockchain-2.jpeg',
          '/photos/2023-blockchain-talk/03-blockchain-3.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Expert Talk on Blockchain — Frame 1',
            subtitle: 'November 30, 2023 · Resource Person: Dr. Thangavel Murugan',
          },
          {
            title: 'Expert Talk on Blockchain — Frame 2',
            subtitle: 'November 30, 2023 · Distributed ledgers & cryptographic security',
          },
          {
            title: 'Expert Talk on Blockchain — Frame 3',
            subtitle: 'November 30, 2023 · Enterprise use cases & student Q&A',
          },
        ],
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
      'Deep Learning Boot Camp, Career Compass engineering orientation, Boot Camp on Learning Experience Design (LXD), and Zenith 2024 Outreach.',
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
        photos: [
          '/photos/2024-deep-learning-bootcamp/01-bootcamp-poster.jpg',
          '/photos/2024-deep-learning-bootcamp/02-dl-112204.jpeg',
          '/photos/2024-deep-learning-bootcamp/03-dl-112220.jpeg',
          '/photos/2024-deep-learning-bootcamp/04-dl-112223.jpeg',
          '/photos/2024-deep-learning-bootcamp/05-dl-112225.jpeg',
          '/photos/2024-deep-learning-bootcamp/06-dl-112227.jpeg',
          '/photos/2024-deep-learning-bootcamp/07-dl-112229.jpeg',
          '/photos/2024-deep-learning-bootcamp/08-dl-112234.jpeg',
        ],
        photoCaptions: [
          {
            title: 'Two Days Boot Camp on Deep Learning — Official Poster',
            subtitle: 'February 29 & March 1, 2024 · Sri Sai Ram Engineering College',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 1',
            subtitle: 'Neural network architectures & hands-on lab walkthrough',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 2',
            subtitle: 'Student cohort engaged in model design & training exercises',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 3',
            subtitle: 'Mentored implementation of deep learning pipelines',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 4',
            subtitle: 'Collaborative debugging and optimization tuning',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 5',
            subtitle: 'Practical lab demonstrations and peer discussions',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 6',
            subtitle: 'Student participants & IEEE Education Society mentors',
          },
          {
            title: 'Deep Learning Bootcamp — Session Record 7',
            subtitle: 'Closing highlights of the two-day intensive bootcamp',
          },
        ],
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
        photos: [
          '/photos/2024-career-compass/01-img-8324.jpg',
          '/photos/2024-career-compass/02-img-8375.jpg',
          '/photos/2024-career-compass/03-img-8383.jpg',
          '/photos/2024-career-compass/04-img-8387.jpg',
          '/photos/2024-career-compass/05-img-8390.jpg',
          '/photos/2024-career-compass/06-img-8392.jpg',
          '/photos/2024-career-compass/07-img-8393.jpg',
          '/photos/2024-career-compass/08-img-8394.jpg',
          '/photos/2024-career-compass/09-img-8396.jpg',
          '/photos/2024-career-compass/10-img-8398.jpg',
          '/photos/2024-career-compass/11-img-8411.jpg',
        ],
        photoCaptions: [
          {
            title: 'Career Compass — Archive Frame 01',
            subtitle: 'April 16, 2024 · Engineering Career Orientation · Sri Sai Ram Engineering College',
          },
          {
            title: 'Career Compass — Archive Frame 02',
            subtitle: 'April 16, 2024 · Exploring industry career pathways',
          },
          {
            title: 'Career Compass — Archive Frame 03',
            subtitle: 'April 16, 2024 · Higher education & skill roadmap briefing',
          },
          {
            title: 'Career Compass — Archive Frame 04',
            subtitle: 'April 16, 2024 · Interactive mentoring session',
          },
          {
            title: 'Career Compass — Archive Frame 05',
            subtitle: 'April 16, 2024 · Student engagement & guidance',
          },
          {
            title: 'Career Compass — Archive Frame 06',
            subtitle: 'April 16, 2024 · Career preparation & Q&A',
          },
          {
            title: 'Career Compass — Archive Frame 07',
            subtitle: 'April 16, 2024 · Speakers and student participants',
          },
          {
            title: 'Career Compass — Archive Frame 08',
            subtitle: 'April 16, 2024 · Portfolio & technical readiness tips',
          },
          {
            title: 'Career Compass — Archive Frame 09',
            subtitle: 'April 16, 2024 · Campus seminar highlights',
          },
          {
            title: 'Career Compass — Archive Frame 10',
            subtitle: 'April 16, 2024 · Mentorship & peer discussion',
          },
          {
            title: 'Career Compass — Archive Frame 11',
            subtitle: 'April 16, 2024 · Closing cohort moments',
          },
        ],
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
        title: 'Boot Camp on Learning Experience Design (LXD)',
        categoryBadge: '2-Day Design Bootcamp',
        categoryTone: 'amber',
        meta: '20–21 June 2024 · Sairam Techno Incubation Conference Hall · Resource Person: Mr. J. Rohan',
        dateBadge: '20–21 June 2024',
        dateVenue: 'Sairam Techno Incubation Conference Hall, Sri Sai Ram Engineering College',
        speakerBadge: 'Guest & Resource Person',
        resourcePersons:
          'Mr. J. Rohan (Director of Strategic Planning, Metasage Alliance) & Inaugural Guest Mr. Navaneethakrishnan Ramanathan',
        committeeBadge: 'Organizing Association',
        organizingCommittee:
          'IEEE Education Society SEC SBC in association with IEEE Education Society Madras Section & Metasage Alliance · Coordinator: Dr. S. Sankari',
        description:
          'Two-day intensive bootcamp on Learning Experience Design (LXD) equipping faculty and students with human-centered curriculum design, interactive pedagogy, and structured instructional prototyping.',
        overviewSegments: [
          s('Two-day intensive '),
          s('Learning Experience Design (LXD) bootcamp', 'amber'),
          s(' hosted at '),
          s('Sairam Techno Incubation Conference Hall', 'cyan'),
          s(' in association with '),
          s('IEEE Education Society Madras Section & Metasage Alliance', 'emerald'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Instructional Design',
            text: 'Hands-on exploration of learner-centered design frameworks led by Mr. J. Rohan.',
            tone: 'cyan',
          },
          {
            label: 'Society Collaboration',
            text: 'Inaugurated by Mr. Navaneethakrishnan Ramanathan (Chairman, IEEE EdSoc Madras Section) and coordinated by Dr. S. Sankari.',
            tone: 'amber',
          },
          {
            label: 'SDG 4 Impact',
            text: 'Advancing modern pedagogical innovation and outcome-driven engineering education.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'Learning Experience Design', tone: 'amber' },
          { label: 'Metasage Alliance', tone: 'cyan' },
          { label: 'SDG 4 Pedagogy', tone: 'emerald' },
        ],
        photos: [
          '/photos/2024-bootcamp-lxd/01-poster.jpg',
          '/photos/2024-bootcamp-lxd/02-001.jpg',
          '/photos/2024-bootcamp-lxd/03-panel.jpg',
          '/photos/2024-bootcamp-lxd/04-session-1.jpg',
          '/photos/2024-bootcamp-lxd/05-session-2.jpg',
        ],
        photoCaptions: [
          {
            title: 'Boot Camp on Learning Experience Design (LXD) — Official Poster',
            subtitle: '20–21 June 2024 · Sairam Techno Incubation Conference Hall',
          },
          {
            title: 'LXD Boot Camp — Opening Assembly',
            subtitle: '20–21 June 2024 · Participants & faculty mentors at Sairam Techno Incubation Hall',
          },
          {
            title: 'Inaugural Dignitaries & Resource Panel',
            subtitle: 'Mr. Navaneethakrishnan Ramanathan, Mr. J. Rohan & Dr. S. Sankari on stage',
          },
          {
            title: 'Interactive LXD Session — Frame 1',
            subtitle: '20–21 June 2024 · Collaborative learning experience design exercises',
          },
          {
            title: 'Interactive LXD Session — Frame 2',
            subtitle: '20–21 June 2024 · Instructional prototyping and cohort engagement',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2024-event-3',
          'Boot Camp on Learning Experience Design (LXD)',
          '20–21 June 2024 · Sairam Techno Incubation Conference Hall',
          'workshop',
          { sky: '#efe1cf', paper: '#f7eedb', ink: '#291a10', accent: '#80411a' },
          [
            'Learning Experience Design (LXD) Frameworks & Pedagogy',
            'Industry Collaboration with Metasage Alliance & IEEE EdSoc MAS',
            'Human-Centered Curriculum Prototyping',
          ]
        ),
      },
      {
        id: '2024-event-4',
        eventNumber: 4,
        title: 'Zenith 2024 Outreach',
        categoryBadge: 'Community Outreach',
        categoryTone: 'emerald',
        meta: '2024 · IEEE Education Society SEC Student Branch Chapter Outreach',
        dateBadge: '2024',
        dateVenue: 'Bharathipuram, Chromepet, Chennai',
        speakerBadge: 'Outreach Volunteers',
        resourcePersons: 'IEEE Education Society SEC Student Volunteers & Coordinators',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Community educational outreach initiative engaging local school students through interactive STEM activities, mentorship, and SDG-aligned learning experiences.',
        overviewSegments: [
          s('Community '),
          s('educational outreach initiative', 'emerald'),
          s(' organized by '),
          s('IEEE Education Society SEC Student Branch Chapter', 'amber'),
          s(' in Chromepet, Chennai to spark '),
          s('hands-on STEM curiosity and inclusive learning', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'School Outreach',
            text: 'Student volunteers facilitated interactive educational activities in Bharathipuram, Chromepet.',
            tone: 'emerald',
          },
          {
            label: 'Chapter Service',
            text: 'Demonstrated IEEE Education Society commitment to SDG 4 quality education beyond campus.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Community Outreach', tone: 'emerald' },
          { label: 'STEM Engagement', tone: 'cyan' },
          { label: 'SDG 4 Initiative', tone: 'amber' },
        ],
        photos: [
          '/photos/2024-zenith-24/01-zenith-24.jpg',
        ],
        photoCaptions: [
          {
            title: 'Zenith 2024 Outreach — Field Cohort',
            subtitle: '2024 · IEEE Education Society Outreach at Chromepet, Chennai',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2024-event-4',
          'Zenith 2024 Outreach',
          '2024 · Chromepet, Chennai',
          'rural',
          { sky: '#efe1cf', paper: '#f7eedb', ink: '#291a10', accent: '#80411a' },
          [
            'Community STEM Engagement & School Outreach',
            'IEEE Education Society Student Volunteers in Action',
            'Advancing Inclusive Quality Education (SDG 4)',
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
      'High-impact 2025 chapter season featuring ML Sprint 1.0, Automation4SDG – Pitch Fest, Zenith 2025 Outreach, and Nextgen Motivation Talks 2025.',
    events: [
      {
        id: '2025-event-1',
        eventNumber: 1,
        title: 'ML Sprint 1.0',
        categoryBadge: 'Machine Learning Track',
        categoryTone: 'cyan',
        meta: '8–12 September 2025 · Sri Sai Ram Engineering College',
        dateBadge: '8–12 September 2025',
        dateVenue: 'Sri Sai Ram Engineering College',
        speakerBadge: 'Technical Mentors',
        resourcePersons: 'IEEE Education Society Technical Mentors & Student Leads',
        committeeBadge: 'Organizing Host',
        organizingCommittee: 'IEEE Education Society SEC Student Branch Chapter',
        description:
          'Multi-day machine learning sprint guiding student participants through supervised modeling, dataset experimentation, and rapid applied ML prototyping.',
        overviewSegments: [
          s('Five-day applied '),
          s('machine learning sprint', 'cyan'),
          s(' equipping undergraduate cohorts to build, evaluate, and present '),
          s('real-world ML workflows', 'amber'),
          s(' under peer and faculty mentorship.'),
        ],
        overviewBullets: [
          {
            label: 'Applied Modeling',
            text: 'Hands-on progression from data preparation to supervised model tuning and evaluation.',
            tone: 'cyan',
          },
          {
            label: 'Sprint Collaboration',
            text: 'Five-day mentored build culminating in group demonstrations at Sri Sai Ram Engineering College.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'Machine Learning', tone: 'cyan' },
          { label: '5-Day Sprint', tone: 'amber' },
          { label: 'Applied AI', tone: 'emerald' },
        ],
        photos: [
          '/photos/2025-ml-sprint-1/01-ml-sprint-1.jpeg',
          '/photos/2025-ml-sprint-1/02-ml-sprint-2.jpeg',
        ],
        photoCaptions: [
          {
            title: 'ML Sprint 1.0 — Participants & Faculty Group',
            subtitle: '8–12 September 2025 · Sri Sai Ram Engineering College',
          },
          {
            title: 'ML Sprint 1.0 — Cohort Assembly',
            subtitle: '8–12 September 2025 · Student participants & chapter advisors',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2025-event-1',
          'ML Sprint 1.0',
          '8–12 September 2025 · Sri Sai Ram Engineering College',
          'ai',
          { sky: '#eadff0', paper: '#f6eedc', ink: '#23162b', accent: '#56276e' },
          [
            'Five-Day Applied Machine Learning Sprint',
            'Hands-On Data Modeling & Peer Mentorship',
            'Student Cohort Demonstrations',
          ]
        ),
      },
      {
        id: '2025-event-2',
        eventNumber: 2,
        title: 'Automation4SDG – Pitch Fest',
        categoryBadge: 'SDG Automation Pitch Fest',
        categoryTone: 'emerald',
        meta: '15 September 2025 · Beta Hall, Sri Sai Ram Engineering College · SDGs 4, 11 & 12',
        dateBadge: '15 September 2025',
        dateVenue: 'Beta Hall, Sri Sai Ram Engineering College',
        speakerBadge: 'Jury & Advisors',
        resourcePersons: 'Faculty Advisors, Industry Evaluators & UiAutomatiX Leads',
        committeeBadge: 'Organizing Partners',
        organizingCommittee:
          'UiAutomatiX Sri Sairam Engineering College in association with IEEE Education Society (Madras Section & SEC IEEE EdSoc SB)',
        description:
          'Full-day innovation pitch fest themed "Transforming Automation into Sustainable Solutions", challenging student teams to align RPA and intelligent automation prototypes with UN SDGs 4, 11, and 12.',
        overviewSegments: [
          s('Full-day '),
          s('sustainable automation pitch fest', 'emerald'),
          s(' hosted at '),
          s('Beta Hall', 'amber'),
          s(' in association with '),
          s('UiAutomatiX & IEEE Education Society', 'cyan'),
          s(', targeting '),
          s('UN SDGs 4, 11 & 12', 'emerald'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'SDG Problem Tracks',
            text: 'Solutions focused on Quality Education (SDG 4), Sustainable Cities (SDG 11), and Responsible Consumption (SDG 12).',
            tone: 'emerald',
          },
          {
            label: 'Prototype Pitching',
            text: 'Student teams pitched live automation workflows before faculty and industry evaluators.',
            tone: 'cyan',
          },
          {
            label: 'Awards & Sponsorship',
            text: 'Recognized top-performing student teams with certificates and sponsored internship pathways.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'SDGs 4 · 11 · 12', tone: 'emerald' },
          { label: 'UiAutomatiX & IEEE EdSoc', tone: 'cyan' },
          { label: 'Beta Hall Pitch Fest', tone: 'amber' },
        ],
        photos: [
          '/photos/2025-automation4sdg/01-pitch-fest-1.jpg',
          '/photos/2025-automation4sdg/02-pitch-fest-2.jpg',
          '/photos/2025-automation4sdg/03-pitch-fest-3.jpg',
          '/photos/2025-automation4sdg/04-pitch-fest-4.jpg',
          '/photos/2025-automation4sdg/05-pitch-fest-5.jpg',
          '/photos/2025-automation4sdg/06-pitch-fest-6.jpg',
        ],
        photoCaptions: [
          {
            title: 'Automation4SDG – Pitch Fest — Event Highlights',
            subtitle: '15 September 2025 · Beta Hall · Transforming Automation into Sustainable Solutions',
          },
          {
            title: 'Internship Sponsor Recognition',
            subtitle: '15 September 2025 · Honoring sponsor support and student achievers',
          },
          {
            title: 'Student Pitch Evaluation & Judging',
            subtitle: '15 September 2025 · Teams presenting SDG-aligned automation prototypes',
          },
          {
            title: 'Team Mentoring & Live Demo Review',
            subtitle: '15 September 2025 · Technical evaluation inside Beta Hall',
          },
          {
            title: 'Faculty Panel & Keynote Briefing',
            subtitle: '15 September 2025 · Opening remarks by IEEE Education Society advisors',
          },
          {
            title: 'Automation4SDG – Pitch Fest — Closing Honors',
            subtitle: '15 September 2025 · Winners, jury members, and organizing team',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2025-event-2',
          'Automation4SDG – Pitch Fest',
          '15 September 2025 · Beta Hall, Sri Sai Ram Engineering College',
          'innovation',
          { sky: '#eadff0', paper: '#f6eedc', ink: '#23162b', accent: '#56276e' },
          [
            'Transforming Automation into Sustainable Solutions',
            'UN SDGs 4, 11 & 12 Student Prototype Pitching',
            'In Association with UiAutomatiX & IEEE Education Society',
          ]
        ),
      },
      {
        id: '2025-event-3',
        eventNumber: 3,
        title: 'Zenith 2025 Outreach',
        categoryBadge: 'Community Outreach',
        categoryTone: 'emerald',
        meta: '2025 (October 26, 2025) · LMS Stadium · In Association with Big Bang',
        dateBadge: '2025',
        dateVenue: 'LMS Stadium, Sri Sai Ram Engineering College',
        speakerBadge: 'Outreach Leadership',
        resourcePersons: 'Mr. V. Prabhu (Executor, IEEE EdSoc) & Dr. S. Sankari (Chapter Advisor)',
        committeeBadge: 'Organizing Association',
        organizingCommittee:
          'SEC IEEE Education Society in association with Big Bang',
        description:
          'Interactive outreach carnival engaging school students with hands-on puzzle stations, memory games, STEM demonstrations, and joyful experiential learning.',
        overviewSegments: [
          s('Experiential '),
          s('Zenith 2025 Outreach carnival', 'emerald'),
          s(' hosted at '),
          s('LMS Stadium', 'amber'),
          s(' in association with '),
          s('Big Bang', 'cyan'),
          s(', bringing interactive STEM puzzles and creative learning games to young learners.'),
        ],
        overviewBullets: [
          {
            label: 'Interactive Stations',
            text: 'Student volunteers designed hands-on stalls including Puzzle Mania and memory challenges.',
            tone: 'emerald',
          },
          {
            label: 'Collaborative Outreach',
            text: 'Executed by SEC IEEE Education Society in association with Big Bang.',
            tone: 'amber',
          },
        ],
        highlightChips: [
          { label: 'LMS Stadium Outreach', tone: 'emerald' },
          { label: 'Hands-On STEM Games', tone: 'cyan' },
          { label: 'SDG 4 Community', tone: 'amber' },
        ],
        photos: [
          '/photos/2025-zenith-25/01-zenith25-poster.jpeg',
          '/photos/2025-zenith-25/02-zenith25-1.jpeg',
          '/photos/2025-zenith-25/03-zenith25-2.jpeg',
          '/photos/2025-zenith-25/04-zenith25-3.jpeg',
          '/photos/2025-zenith-25/05-zenith25-4.jpeg',
          '/photos/2025-zenith-25/06-zenith25-5.jpeg',
          '/photos/2025-zenith-25/07-zenith25-6.jpeg',
          '/photos/2025-zenith-25/08-zenith25-7.jpeg',
        ],
        photoCaptions: [
          {
            title: "Zenith'25 Outreach — Official Invitation Poster",
            subtitle: '2025 · SEC IEEE Education Society in association with Big Bang · LMS Stadium',
          },
          {
            title: 'Puzzle Mania Outreach Station',
            subtitle: '2025 · Young learners engaging in hands-on visual & logic puzzles',
          },
          {
            title: 'Zenith 2025 Outreach — Activity Booth 1',
            subtitle: '2025 · Student volunteers guiding experiential STEM activities',
          },
          {
            title: 'Zenith 2025 Outreach — Activity Booth 2',
            subtitle: '2025 · Interactive group games & peer learning',
          },
          {
            title: 'Zenith 2025 Outreach — Activity Booth 3',
            subtitle: '2025 · Creative problem-solving stations at LMS Stadium',
          },
          {
            title: 'Zenith 2025 Outreach — Activity Booth 4',
            subtitle: '2025 · Engaging visiting students through playful education',
          },
          {
            title: 'Zenith 2025 Outreach — Activity Booth 5',
            subtitle: '2025 · Chapter volunteers supporting SDG 4 outreach',
          },
          {
            title: 'Zenith 2025 Outreach — Closing Highlights',
            subtitle: '2025 · Memorable outreach moments with participants and volunteers',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2025-event-3',
          'Zenith 2025 Outreach',
          '2025 · LMS Stadium · In Association with Big Bang',
          'rural',
          { sky: '#eadff0', paper: '#f6eedc', ink: '#23162b', accent: '#56276e' },
          [
            "Zenith'25 Outreach in Association with Big Bang",
            'Interactive STEM Puzzles & Experiential Learning Stations',
            'Community Impact at LMS Stadium',
          ]
        ),
      },
      {
        id: '2025-event-4',
        eventNumber: 4,
        title: 'Nextgen Motivation Talks 2025',
        categoryBadge: 'Global Industry Conclave',
        categoryTone: 'amber',
        meta: '2025 (October 28, 2025) · SSR Hall · Speakers: Bruno Cochet & Shanmugam P',
        dateBadge: '2025',
        dateVenue: 'SSR Hall, Sri Sai Ram Engineering College',
        speakerBadge: 'Distinguished Speakers',
        resourcePersons:
          'Bruno Cochet (Global Client Center Head, KPMG) & Shanmugam P (Sr. Manager Global Expansion Strategies Lead, Cognizant)',
        committeeBadge: 'Organizing Partners',
        organizingCommittee:
          'IEEE Education Society SEC SBC, IEEE SEC Student Branch & ICT Academy · Advisor: Dr. S. Sankari',
        description:
          'NextGen Inspire motivation conclave bringing global corporate leaders from KPMG and Cognizant in association with ICT Academy to inspire engineering undergraduates on resilience, global careers, and continuous growth.',
        overviewSegments: [
          s('Flagship '),
          s('NextGen Inspire Motivation Talk', 'amber'),
          s(' at '),
          s('SSR Hall', 'cyan'),
          s(' in association with '),
          s('ICT Academy', 'emerald'),
          s(', featuring global industry leaders '),
          s('Bruno Cochet (KPMG) & Shanmugam P (Cognizant)', 'cyan'),
          s('.'),
        ],
        overviewBullets: [
          {
            label: 'Global Leadership',
            text: 'Insights from Bruno Cochet (Global Client Center Head, KPMG) and Shanmugam P (Cognizant).',
            tone: 'cyan',
          },
          {
            label: 'Industry Partnership',
            text: 'Co-hosted by IEEE Education Society SEC SBC, IEEE SEC Student Branch, and ICT Academy.',
            tone: 'amber',
          },
          {
            label: 'Student Inspiration',
            text: 'Empowered undergraduates with practical perspectives on global careers and adaptability.',
            tone: 'emerald',
          },
        ],
        highlightChips: [
          { label: 'KPMG & Cognizant Leaders', tone: 'cyan' },
          { label: 'ICT Academy Collaboration', tone: 'emerald' },
          { label: 'SSR Hall Conclave', tone: 'amber' },
        ],
        photos: [
          '/photos/2025-nextgen-motivation-talks/01-poster.jpeg',
          '/photos/2025-nextgen-motivation-talks/02-session-1.jpeg',
          '/photos/2025-nextgen-motivation-talks/03-session-2.jpeg',
          '/photos/2025-nextgen-motivation-talks/04-session-3.jpeg',
          '/photos/2025-nextgen-motivation-talks/05-session-4.jpeg',
          '/photos/2025-nextgen-motivation-talks/06-session-5.jpeg',
          '/photos/2025-nextgen-motivation-talks/07-session-6.jpeg',
          '/photos/2025-nextgen-motivation-talks/08-session-7.jpeg',
          '/photos/2025-nextgen-motivation-talks/09-session-8.jpeg',
          '/photos/2025-nextgen-motivation-talks/10-session-9.jpeg',
          '/photos/2025-nextgen-motivation-talks/11-session-10.jpeg',
          '/photos/2025-nextgen-motivation-talks/12-session-11.jpeg',
          '/photos/2025-nextgen-motivation-talks/13-session-12.jpeg',
          '/photos/2025-nextgen-motivation-talks/14-session-13.jpeg',
        ],
        photoCaptions: [
          {
            title: 'NextGen Inspire Motivation Talk — Official Poster',
            subtitle: '2025 · SSR Hall · Bruno Cochet (KPMG) & Shanmugam P (Cognizant)',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 01',
            subtitle: '2025 · Opening reception & assembly at SSR Hall',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 02',
            subtitle: '2025 · Welcoming distinguished industry speakers',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 03',
            subtitle: '2025 · Keynote address & leadership insights',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 04',
            subtitle: '2025 · Student audience engagement in SSR Hall',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 05',
            subtitle: '2025 · Industry mentorship & global career perspectives',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 06',
            subtitle: '2025 · Interactive dialogue with KPMG & Cognizant leaders',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 07',
            subtitle: '2025 · Faculty coordinators & guest speakers on stage',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 08',
            subtitle: '2025 · Student Q&A and career motivation takeaways',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 09',
            subtitle: '2025 · Conclave highlights with ICT Academy partners',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 10',
            subtitle: '2025 · Speaker felicitation and recognition',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 11',
            subtitle: '2025 · Dignitaries and IEEE Education Society leadership',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 12',
            subtitle: '2025 · Organizing team and student coordinators',
          },
          {
            title: 'Nextgen Motivation Talks — Session Frame 13',
            subtitle: '2025 · Closing group photo at SSR Hall',
          },
        ],
        defaultSlides: buildThemedPlates(
          '2025-event-4',
          'Nextgen Motivation Talks 2025',
          '2025 · SSR Hall · Bruno Cochet & Shanmugam P',
          'keynote',
          { sky: '#eadff0', paper: '#f6eedc', ink: '#23162b', accent: '#56276e' },
          [
            'NextGen Inspire Conclave with KPMG & Cognizant Leaders',
            'In Association with IEEE EdSoc & ICT Academy',
            'Student Motivation & Global Career Readiness',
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
        photos: [
          '/photos/2026-edxtra/01-edxtra-1.png',
          '/photos/2026-edxtra/02-edxtra-2.png',
        ],
        photoCaptions: [
          {
            title: 'EDXTRA 2026 Hackathon — Archive Frame 1',
            subtitle: 'March 16, 2026 · Apple Hall, Dept. of IT · SDGs 4, 9 & 12',
          },
          {
            title: 'EDXTRA 2026 Hackathon — Archive Frame 2',
            subtitle: 'March 16, 2026 · Mentored by Rajesh Bhoopalan & Vigneshwara K',
          },
        ],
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
        photos: [
          '/photos/2026-eduverse/01-eduverse-invitation.jpg',
          '/photos/2026-eduverse/02-img-0199.jpg',
          '/photos/2026-eduverse/03-img-0781.jpg',
          '/photos/2026-eduverse/04-img-0995.jpg',
          '/photos/2026-eduverse/05-img-1010.jpg',
          '/photos/2026-eduverse/06-img-1186.jpg',
          '/photos/2026-eduverse/07-img-1224.jpg',
        ],
        photoCaptions: [
          {
            title: 'EDUVERSE Extravaganza 2.0 — Official Invitation',
            subtitle: 'August 13–14, 2026 · Nationwide Tech & Talent Festival · ₹40,000 Prize Pool',
          },
          {
            title: 'EDUVERSE Extravaganza 2.0 — Event Highlight 1',
            subtitle: 'Sri Sai Ram Engineering College · In association with Softrate & The CorporateWorms',
          },
          {
            title: 'EDUVERSE Extravaganza 2.0 — Competition Floor',
            subtitle: 'Student participants working across technical and strategy tracks',
          },
          {
            title: 'EDUVERSE Extravaganza 2.0 — Event Highlight 3',
            subtitle: 'Flagship competitions & live evaluation rounds',
          },
          {
            title: 'EDUVERSE Extravaganza 2.0 — Event Highlight 4',
            subtitle: 'Student teams & distinguished panel interaction',
          },
          {
            title: 'EDUVERSE Extravaganza 2.0 — Event Highlight 5',
            subtitle: 'Two-day festival showcase & awards proceedings',
          },
          {
            title: 'EDUVERSE Extravaganza 2.0 — Volunteers & Organizing Team',
            subtitle: 'Student volunteers and organizing committee with certificates',
          },
        ],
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
        photos: [
          '/photos/2026-sird/01-sird-1.jpeg',
          '/photos/2026-sird/02-sird-2.jpeg',
          '/photos/2026-sird/03-sird-3.jpeg',
          '/photos/2026-sird/04-sird-4.jpeg',
          '/photos/2026-sird/05-sird-5.jpeg',
          '/photos/2026-sird/06-sird-6.jpeg',
          '/photos/2026-sird/07-sird-7.jpeg',
        ],
        photoCaptions: [
          {
            title: 'SIRD Immersion Program — Field Visit 1',
            subtitle: 'State Institute of Rural Development · First-Year Student Immersion',
          },
          {
            title: 'SIRD Immersion Program — Field Visit 2',
            subtitle: 'Exploring Local Sustainable Development Goals (LSDGs) & rural governance',
          },
          {
            title: 'SIRD Immersion Program — Field Visit 3',
            subtitle: 'Experiential civic engineering & community welfare learning',
          },
          {
            title: 'SIRD Immersion Program — Field Visit 4',
            subtitle: 'Interactive field sessions with SIRD facilitators & faculty mentors',
          },
          {
            title: 'SIRD Immersion Program — Field Visit 5',
            subtitle: 'On-ground study of sustainable village infrastructure models',
          },
          {
            title: 'SIRD Immersion Program — Field Visit 6',
            subtitle: 'First-year cohort group engagement · SDGs 4, 11 & 17',
          },
          {
            title: 'SIRD Immersion Program — Field Visit 7',
            subtitle: 'Closing field immersion highlights at SIRD',
          },
        ],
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
        photos: [
          '/photos/2026-edspark/01-edspark-1.jpeg',
          '/photos/2026-edspark/02-edspark-2.jpeg',
        ],
        photoCaptions: [
          {
            title: 'EdSpark 1.0 — Online Workshop Frame 1',
            subtitle: 'October 10–11, 2026 · HTML, CSS, Flexbox & JavaScript via Google Meet',
          },
          {
            title: 'EdSpark 1.0 — Online Workshop Frame 2',
            subtitle: 'October 11, 2026 · Coordinated by Lakshan M, Rifaath Fathimah S & Mythili R',
          },
        ],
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
