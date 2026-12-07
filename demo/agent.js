// Read the same student record as My campus. Mutations always open a reviewable form.
import {
  state,
  agenda,
  meetings,
  day,
  dateLabel,
  sections
} from './student.js';
export const prompts = [
  'Give me my daily briefing.',
  'What is coming up this week?',
  'What assignments are due?',
  'What dates are coming up on Canvas?',
  'Show my unread email.',
  'What classes do I have tomorrow?',
  'Start a reimbursement.',
  'Start a school application.',
  'Which clubs can I join?',
  'Show my account.'
];
const list = (intro, lines) =>
  lines.length ? intro + '\n' + lines.join('\n') : '';
export function respond(input) {
  const q = input.toLowerCase(),
    s = state();
  const reply = (text, section, label = sections[section]) => ({
    text,
    links: [[label, section]]
  });
  if (
    /briefing|daily summary|catch me up|what needs my attention|每日简报|今日概览/.test(
      q
    )
  ) {
    const unread = s.mail.filter((m) => m.folder === 'Inbox' && !m.read).length;
    const now = Date.now();
    const next = agenda(s).find(
      (e) => new Date(e.date + 'T' + e.time).getTime() >= now
    );
    const pending = [...s.requests, ...s.expenses].filter((r) =>
      ['Submitted', 'In review'].includes(r.status)
    ).length;
    const event = next
      ? 'Next on your calendar: ' +
        next.title +
        ' · ' +
        dateLabel(next.date) +
        ' at ' +
        next.time +
        '.'
      : 'No more events in the next seven days.';
    return {
      text:
        event +
        '\nUnread messages: ' +
        unread +
        '. Applications and expenses awaiting review: ' +
        pending +
        '.',
      links: [
        ['Upcoming dates', 'agenda'],
        ['School email', 'mail']
      ]
    };
  }
  if (/reimburse|expense|receipt|报销/.test(q)) {
    if (/new|start|create|file|claim|申请|新建/.test(q))
      return reply(
        'Start a draft with the amount, business purpose and a sample receipt reference.',
        'expenses/new',
        'New reimbursement'
      );
    return reply(
      list(
        'Your reimbursements:',
        s.expenses.map(
          (r) =>
            r.title + ' · $' + Number(r.amount).toFixed(2) + ' · ' + r.status
        )
      ) || 'You have no reimbursements yet.',
      'expenses'
    );
  }
  if (
    /school application|school request|my applications?|travel authori[sz]ation|course approval|申报/.test(
      q
    )
  ) {
    if (/new|start|create|file|新建/.test(q))
      return reply(
        'Choose the application type and enter your requested date.',
        'requests/new',
        'New application'
      );
    return reply(
      list(
        'Your school applications:',
        s.requests.map((r) => r.title + ' · ' + r.status)
      ) || 'You have no school applications yet.',
      'requests'
    );
  }
  if (/email|e-mail|inbox|mailbox|邮件|邮箱/.test(q)) {
    if (/draft|compose|write|撰写/.test(q))
      return reply(
        'Write a message in your demo mailbox.',
        'mail/compose',
        'Compose'
      );
    const unread = s.mail.filter((m) => m.folder === 'Inbox' && !m.read);
    return {
      ...reply(
        list(
          'Unread mail:',
          unread.slice(0, 4).map((m) => m.subject)
        ) || 'Your inbox is all caught up.',
        'mail'
      ),
      links: [
        ...unread.slice(0, 2).map((m) => [m.subject, 'mail/' + m.id]),
        ['Open inbox', 'mail']
      ]
    };
  }
  if (/canvas|assignment|homework|coursework|作业/.test(q)) {
    const calendar = /date|calendar|upcoming|近期|日期/.test(q);
    const items = s.canvas
      .filter((c) =>
        calendar
          ? !c.done && c.date >= day() && c.date < day(7)
          : c.kind === 'Assignment' && !c.done
      )
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      text:
        list(
          calendar ? 'Canvas dates this week:' : 'Open assignments:',
          items.map(
            (c) => c.title + ' · ' + dateLabel(c.date) + ' at ' + c.time
          )
        ) ||
        (calendar
          ? 'No upcoming Canvas dates this week.'
          : 'All assignments are marked done.'),
      links: [
        ...items.slice(0, 3).map((c) => [c.title, 'canvas/' + c.id]),
        ['Open Canvas', 'canvas']
      ]
    };
  }
  if (
    /class(es)? (schedule|do i have|today|tomorrow)|timetable|my (classes|schedule)|课表|上课/.test(
      q
    )
  ) {
    if (/today|tomorrow|今天|明天/.test(q)) {
      const offset = /tomorrow|明天/.test(q) ? 1 : 0;
      return reply(
        list(
          'Classes on ' + dateLabel(day(offset)) + ':',
          meetings(s, offset).map(
            (c) => c.start + '–' + c.end + ' · ' + c.title + ' · ' + c.room
          )
        ) || 'You have no classes on ' + dateLabel(day(offset)) + '.',
        'timetable'
      );
    }
    return reply(
      'Your weekly timetable has ' + s.classes.length + ' class meetings.',
      'timetable'
    );
  }
  if (/club|rsvp|社团/.test(q)) {
    return reply(
      list(
        'Campus clubs:',
        s.clubs.map(
          (c) =>
            c.title +
            ' · ' +
            (c.rsvp ? 'Attending ' + c.event : c.member ? 'Member' : c.event)
        )
      ),
      'clubs'
    );
  }
  if (/account|my profile|my name|my program|账号|帐号|个人信息/.test(q))
    return reply(
      s.profile.preferred +
        ' · ' +
        s.profile.program +
        ' · ' +
        s.profile.year +
        '\n' +
        s.profile.email,
      'account'
    );
  if (
    /upcoming|coming up|week|agenda|deadline|important date|what.s next|日程|近期|重要日期/.test(
      q
    )
  ) {
    const events = agenda(s);
    return reply(
      list(
        'Coming up in the next seven days:',
        events.map((e) => dateLabel(e.date) + ' ' + e.time + ' · ' + e.title)
      ) || 'Your next seven days are clear.',
      'agenda'
    );
  }
  return null;
}
