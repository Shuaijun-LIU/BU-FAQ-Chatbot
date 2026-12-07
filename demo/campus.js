import {
  STORE,
  sections,
  days,
  day,
  dateLabel,
  state,
  change,
  reset,
  storageNotice,
  agenda,
  notify,
  uid
} from './student.js';
import { el, field, row, option } from './ui.js';
import {
  panel,
  form,
  toolbar,
  open,
  go,
  feedback,
  missing,
  action
} from './forms.js';
import { mailbox, workflows } from './workflows.js';

function account() {
  const p = state().profile;
  const check = el('label');
  const c = el('input');
  c.type = 'checkbox';
  c.name = 'updates';
  c.checked = p.notifications;
  check.append(c, ' Send activity updates to my demo inbox');
  panel.append(
    form(
      [
        field('Full name', 'name', p.name),
        field('Preferred name', 'preferred', p.preferred),
        field('Program', 'program', p.program),
        field('Year of study', 'year', p.year),
        field('Demo school email', 'email', p.email, { type: 'email' }),
        check
      ],
      'Save changes',
      (v) => {
        change((s) => {
          s.profile = {
            name: v.name,
            preferred: v.preferred,
            program: v.program,
            year: v.year,
            email: v.email,
            notifications: !!v.updates
          };
        });
        feedback('Account details saved.');
      }
    )
  );
  panel.append(el('hr'));
  toolbar(
    action('Download my demo data', () => {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(state(), null, 2)], {
          type: 'application/json'
        })
      );
      const a = el('a');
      a.href = url;
      a.download = 'student-demo.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }),
    action('Reset demo data', () => {
      if (
        confirm(
          'Restore the sample account and remove all changes in this demo?'
        )
      ) {
        reset();
        render();
        feedback('Sample account restored.');
      }
    })
  );
}
function dates() {
  const events = agenda(state());
  panel.append(
    el(
      'p',
      'The next seven days, including your classes, coursework and club RSVPs.'
    )
  );
  for (const e of events)
    panel.append(
      row(
        e.title,
        dateLabel(e.date) + ' · ' + e.time + ' · ' + e.source,
        open('View', e.link)
      )
    );
  if (!events.length)
    panel.append(el('p', 'Nothing scheduled for the next seven days.'));
}
function timetable(id) {
  const classes = state().classes;
  if (id) {
    const current = classes.find((c) => c.id === id);
    if (id !== 'new' && !current) return missing('timetable');
    panel.append(
      form(
        [
          field('Course', 'title', current?.title || ''),
          field('Day', 'weekday', days[current?.weekday ?? 1], {
            options: days
          }),
          field('Start', 'start', current?.start || '18:00', { type: 'time' }),
          field('End', 'end', current?.end || '20:00', { type: 'time' }),
          field('Location', 'room', current?.room || '')
        ],
        'Save class',
        (v) => {
          v.weekday = days.indexOf(v.weekday);
          if (v.end <= v.start)
            return feedback('The end time must follow the start time.');
          if (
            state().classes.some(
              (c) =>
                c.id !== id &&
                c.weekday === v.weekday &&
                c.start < v.end &&
                v.start < c.end
            )
          )
            return feedback('This class overlaps another meeting.');
          change((s) => {
            const item = s.classes.find((c) => c.id === id);
            if (item) Object.assign(item, v);
            else s.classes.push({ ...v, id: uid() });
          });
          go('timetable');
        },
        'timetable'
      )
    );
    return;
  }
  toolbar(open('Add class', 'timetable/new'));
  if (!classes.length) panel.append(el('p', 'Your timetable is empty.'));
  for (const c of classes
    .slice()
    .sort(
      (a, b) =>
        ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7) ||
        a.start.localeCompare(b.start)
    )) {
    panel.append(
      row(
        c.title,
        days[c.weekday] + ' · ' + c.start + '–' + c.end + ' · ' + c.room,
        open('Edit', 'timetable/' + c.id),
        action('Remove', () => {
          if (confirm('Remove ' + c.title + ' from your schedule?')) {
            change((s) => {
              s.classes = s.classes.filter((x) => x.id !== c.id);
            });
            render();
          }
        })
      )
    );
  }
}
function canvas(id, mode) {
  const items = state().canvas;
  if (!id) {
    for (const c of items
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))) {
      panel.append(
        row(
          c.title,
          [
            c.course,
            c.kind,
            dateLabel(c.date),
            c.time,
            c.submission ? 'Submitted' : c.done ? 'Done' : ''
          ]
            .filter(Boolean)
            .join(' · '),
          open('View', 'canvas/' + c.id)
        )
      );
    }
    return;
  }
  const c = items.find((x) => x.id === id);
  if (!c) return missing('canvas');
  panel.append(
    el('h3', c.title),
    el(
      'p',
      c.course + ' · ' + c.kind + ' · ' + dateLabel(c.date) + ' at ' + c.time
    ),
    el('p', c.body, 'prose')
  );
  const controls = [];
  if (c.kind === 'Assignment' && mode === 'submit') {
    panel.append(
      form(
        [
          field('Your demo response', 'response', c.submission?.text || '', {
            type: 'textarea',
            maxlength: 6000
          })
        ],
        'Submit response in demo',
        (v) => {
          change((st) => {
            const item = st.canvas.find((x) => x.id === id);
            item.done = true;
            item.submission = { text: v.response, date: day() };
            notify(
              st,
              item.title + ' · Submitted',
              'Your practice response is saved in this demo.',
              'canvas/' + id
            );
          });
          go('canvas/' + id);
        },
        'canvas/' + id
      )
    );
    return;
  }
  if (c.submission)
    panel.append(
      el('h3', 'Submitted response'),
      el('p', c.submission.text, 'prose')
    );
  if (c.kind === 'Assignment')
    controls.push(
      open(
        c.submission ? 'Revise response' : 'Write a response',
        'canvas/' + id + '/submit'
      )
    );
  if (c.kind === 'Assignment' && !c.submission)
    controls.push(
      action(c.done ? 'Reopen assignment' : 'Mark done', () => {
        change((s) => {
          const item = s.canvas.find((x) => x.id === id);
          item.done = !c.done;
          notify(
            s,
            item.title,
            item.done
              ? 'Marked done in your personal coursework list.'
              : 'Reopened in your personal coursework list.',
            'canvas/' + id
          );
        });
        render();
        feedback('Coursework updated.');
      })
    );
  toolbar(...controls, open('Back to Canvas', 'canvas'));
}
function clubs() {
  for (const c of state().clubs) {
    const update = (join) => {
      change((s) => {
        const club = s.clubs.find((x) => x.id === c.id);
        if (join) {
          club.member = !c.member;
          if (!club.member) club.rsvp = false;
        } else if (club.member) club.rsvp = !c.rsvp;
        const subject = join
          ? (club.member ? 'Joined ' : 'Left ') + club.title
          : (club.rsvp ? 'RSVP confirmed · ' : 'RSVP canceled · ') + club.event;
        notify(
          s,
          subject,
          club.event + ' · ' + dateLabel(club.date) + ' at ' + club.time + '.',
          'clubs'
        );
      });
      render();
    };
    const controls = [
      action(c.member ? 'Leave club' : 'Join club', () => update(true))
    ];
    if (c.member)
      controls.push(
        action(c.rsvp ? 'Cancel RSVP' : 'RSVP', () => update(false))
      );
    panel.append(
      row(
        c.title,
        c.event + ' · ' + dateLabel(c.date) + ' · ' + c.time + ' · ' + c.place,
        ...controls
      )
    );
  }
}
const select = document.querySelector('#section');
for (const [key, label] of Object.entries(sections))
  select.append(option(key, label));
select.onchange = () => go(select.value);
function render() {
  const [key, id, mode] = location.hash.slice(1).split('/');
  const section = Object.hasOwn(sections, key) ? key : 'agenda';
  state();
  feedback(storageNotice);
  select.value = section;
  panel.replaceChildren();
  document.querySelector('#panel-title').textContent = sections[section];
  if (section === 'account') account();
  if (section === 'agenda') dates();
  if (section === 'timetable') timetable(id);
  if (section === 'canvas') canvas(id, mode);
  if (section === 'clubs') clubs();
  if (section === 'mail') mailbox(id, mode, render);
  if (section === 'requests' || section === 'expenses')
    workflows(section, id, mode, render);
}
window.addEventListener('hashchange', () => {
  render();
  document.querySelector('#panel-title').focus();
});
window.addEventListener('storage', (e) => {
  if (e.key === STORE && !panel.querySelector('form')) render();
});
render();
