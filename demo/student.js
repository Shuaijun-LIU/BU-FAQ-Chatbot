// Shared by the conversation and campus pages. All dates use the browser's local calendar.
export const STORE = 'bu-faq.student-demo.v1';
const STUDENT_SERVICES_EMAIL = 'student-services@campus.example';
export const sections = {
  agenda: 'Upcoming dates',
  account: 'My account',
  mail: 'School email',
  timetable: 'Class schedule',
  canvas: 'Canvas',
  clubs: 'Clubs',
  requests: 'School applications',
  expenses: 'Reimbursements'
};
export const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function day(offset = 0, base = new Date()) {
  const date = new Date(base);
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}
export function dateLabel(value) {
  return new Date(value + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
export const uid = () => crypto.randomUUID();
function seed() {
  return {
    version: 1,
    profile: {
      name: 'Alex Morgan',
      preferred: 'Alex',
      program: 'Computer Science',
      year: 'Graduate, year 1',
      email: 'alex@campus.example',
      notifications: true
    },
    classes: [
      {
        id: 'cs601',
        title: 'CS 601 · Web development',
        weekday: 1,
        start: '18:00',
        end: '20:45',
        room: 'Demo room 214'
      },
      {
        id: 'cs669',
        title: 'CS 669 · Database design',
        weekday: 3,
        start: '18:00',
        end: '20:45',
        room: 'Demo room 306'
      }
    ],
    canvas: [
      {
        id: 'schema',
        title: 'Database schema draft',
        course: 'CS 669',
        date: day(2),
        time: '23:59',
        kind: 'Assignment',
        body: 'Sketch a relational schema for the campus library. Include primary keys and a short explanation of your relationships.',
        done: false
      },
      {
        id: 'project',
        title: 'Project proposal',
        course: 'CS 601',
        date: day(5),
        time: '17:00',
        kind: 'Assignment',
        body: 'Describe your web application, its audience and one interaction you plan to prototype.',
        done: false
      },
      {
        id: 'conference',
        title: 'Project conference',
        course: 'CS 601',
        date: day(4),
        time: '16:00',
        kind: 'Course date',
        body: 'Bring your proposal outline to the course discussion.',
        done: false
      }
    ],
    clubs: [
      {
        id: 'computing',
        title: 'Computing Society',
        event: 'Student project night',
        date: day(3),
        time: '18:30',
        place: 'Demo makerspace',
        member: false,
        rsvp: false
      },
      {
        id: 'photo',
        title: 'Campus Photography',
        event: 'Charles River photo walk',
        date: day(6),
        time: '10:00',
        place: 'Demo student center',
        member: false,
        rsvp: false
      }
    ],
    mail: [
      {
        id: 'welcome',
        folder: 'Inbox',
        from: STUDENT_SERVICES_EMAIL,
        to: 'alex@campus.example',
        subject: 'Welcome to the semester',
        body: 'Your weekly class schedule is ready. Check your course meetings before the first session.',
        link: 'timetable',
        read: false,
        date: day()
      },
      {
        id: 'canvas-mail',
        folder: 'Inbox',
        from: 'canvas@campus.example',
        to: 'alex@campus.example',
        subject: 'Database schema draft is available',
        body: 'The assignment brief and due date are available in your Canvas workspace.',
        link: 'canvas/schema',
        read: false,
        date: day()
      }
    ],
    requests: [],
    expenses: []
  };
}
function parseState(raw) {
  const s = JSON.parse(raw);
  if (
    s?.version !== 1 ||
    !s.profile ||
    !['classes', 'canvas', 'clubs', 'mail', 'requests', 'expenses'].every((k) =>
      Array.isArray(s[k])
    )
  )
    throw new Error('Saved demo data could not be read.');
  // Existing demo accounts retain the welcome message's folder and read status.
  const welcome = s.mail.find((message) => message.id === 'welcome');
  if (welcome) welcome.from = STUDENT_SERVICES_EMAIL;
  return s;
}
let memory;
export let storageNotice = '';
export function state() {
  if (storageNotice) return memory;
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) return parseState(raw);
    memory = seed();
    localStorage.setItem(STORE, JSON.stringify(memory));
  } catch {
    memory ??= seed();
    storageNotice =
      'Browser storage is unavailable. Changes will last for this page only.';
  }
  return memory;
}
export function change(edit) {
  const s = state();
  edit(s);
  memory = s;
  try {
    if (!storageNotice) localStorage.setItem(STORE, JSON.stringify(s));
  } catch {
    storageNotice =
      'Browser storage is unavailable. Changes will last for this page only.';
  }
  return s;
}
export function reset() {
  memory = seed();
  try {
    localStorage.setItem(STORE, JSON.stringify(memory));
    storageNotice = '';
  } catch {
    storageNotice =
      'Browser storage is unavailable. Changes will last for this page only.';
  }
}
export function notify(s, subject, body, link) {
  if (s.profile.notifications)
    s.mail.unshift({
      id: uid(),
      folder: 'Inbox',
      from: STUDENT_SERVICES_EMAIL,
      to: s.profile.email,
      subject,
      body,
      link,
      read: false,
      date: day()
    });
}
export function meetings(s, offset) {
  const weekday = new Date(day(offset) + 'T12:00:00').getDay();
  return s.classes
    .filter((c) => c.weekday === weekday)
    .sort((a, b) => a.start.localeCompare(b.start));
}
export function agenda(s, horizon = 7) {
  const entries = [];
  for (let i = 0; i < horizon; i++) {
    for (const c of meetings(s, i))
      entries.push({
        title: c.title,
        date: day(i),
        time: c.start,
        link: 'timetable',
        source: c.room
      });
  }
  for (const c of s.canvas.filter((c) => !c.done))
    entries.push({ ...c, link: 'canvas/' + c.id, source: c.course });
  for (const c of s.clubs.filter((c) => c.rsvp))
    entries.push({ ...c, title: c.event, link: 'clubs', source: c.title });
  return entries
    .filter((e) => e.date >= day() && e.date < day(horizon))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
export function campusURL(route) {
  return 'campus.html#' + route;
}
