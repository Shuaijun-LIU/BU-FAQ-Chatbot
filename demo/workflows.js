import { state, change, day, dateLabel, notify, uid } from './student.js';
import { el, field, row } from './ui.js';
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

const labels = {
  requests: {
    single: 'application',
    newLabel: 'New application',
    categories: [
      'Course approval',
      'Travel authorization',
      'Event registration'
    ]
  },
  expenses: {
    single: 'reimbursement',
    newLabel: 'New reimbursement',
    categories: ['Travel', 'Course materials', 'Club event']
  }
};
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});
function summary(r) {
  return [r.category, r.amount ? money.format(r.amount) : '', r.status]
    .filter(Boolean)
    .join(' · ');
}
export function workflows(kind, id, mode, refresh) {
  const s = state(),
    config = labels[kind],
    expense = kind === 'expenses';
  if (!id) {
    toolbar(open(config.newLabel, kind + '/new'));
    if (!s[kind].length)
      panel.append(
        el(
          'p',
          'You have no ' +
            (expense ? 'reimbursements' : 'applications') +
            ' yet.'
        )
      );
    for (const r of s[kind])
      panel.append(row(r.title, summary(r), open('View', kind + '/' + r.id)));
    return;
  }
  const r = s[kind].find((x) => x.id === id);
  if (id !== 'new' && !r) return missing(kind);
  if (id === 'new' || (mode === 'edit' && r.status === 'Draft')) {
    const fields = [
      field('Title', 'title', r?.title || ''),
      field('Category', 'category', r?.category || config.categories[0], {
        options: config.categories
      }),
      field(
        expense ? 'Expense date' : 'Requested date',
        'date',
        r?.date || day(),
        { type: 'date' }
      ),
      field(
        expense ? 'Business purpose' : 'Reason',
        'reason',
        r?.reason || '',
        { type: 'textarea', maxlength: 2000 }
      )
    ];
    if (expense)
      fields.push(
        field('Amount (USD)', 'amount', r?.amount ?? '', {
          type: 'number',
          step: '0.01',
          min: '0.01',
          max: '999999.99'
        }),
        field('Demo receipt reference', 'receipt', r?.receipt || '', {
          placeholder: 'e.g. Sample receipt 12'
        })
      );
    panel.append(
      form(
        fields,
        'Save draft',
        (v) => {
          const key = r?.id || uid();
          change((st) => {
            const current = st[kind].find((x) => x.id === key);
            if (current && current.status !== 'Draft') return;
            if (expense) v.amount = Number(v.amount);
            if (current) Object.assign(current, v);
            else
              st[kind].unshift({
                ...v,
                id: key,
                status: 'Draft',
                history: [{ status: 'Draft', date: day() }]
              });
          });
          go(kind + '/' + key);
        },
        kind
      )
    );
    return;
  }
  panel.append(
    el('h3', r.title),
    el('p', summary(r)),
    el('p', dateLabel(r.date)),
    el('p', r.reason, 'prose')
  );
  if (expense) panel.append(el('p', 'Receipt: ' + r.receipt));
  const route = kind + '/' + id;
  function advance(label, status) {
    return action(label, () => {
      change((st) => {
        const item = st[kind].find((x) => x.id === id);
        if (!item || item.status !== r.status) return;
        item.status = status;
        item.history.push({ status, date: day() });
        notify(
          st,
          item.title + ' · ' + status,
          'Your demo ' +
            config.single +
            ' is now ' +
            status.toLowerCase() +
            '.',
          route
        );
      });
      refresh();
      feedback('Updated in the demo.');
    });
  }
  const controls = [];
  if (r.status === 'Draft')
    controls.push(
      open('Edit draft', route + '/edit'),
      advance('Submit in demo', 'Submitted')
    );
  if (r.status === 'Submitted')
    controls.push(
      advance('Simulate review', 'In review'),
      advance('Withdraw to draft', 'Draft')
    );
  if (r.status === 'In review')
    controls.push(
      advance('Simulate approval', 'Approved'),
      advance('Return for changes', 'Draft')
    );
  if (expense && r.status === 'Approved')
    controls.push(advance('Simulate payment', 'Reimbursed'));
  toolbar(...controls, open('Back to list', kind));
  const trail = el('details');
  trail.append(el('summary', 'History'));
  const history = el('ol');
  for (const step of r.history)
    history.append(el('li', dateLabel(step.date) + ' · ' + step.status));
  trail.append(history);
  panel.append(trail);
}

const folders = ['Inbox', 'Drafts', 'Sent', 'Archive'];
export function mailbox(id, mode, refresh) {
  const s = state();
  if (!id || folders.includes(id)) {
    const folder = id || 'Inbox';
    const select = el('select');
    select.setAttribute('aria-label', 'Mail folder');
    for (const name of folders)
      select.add(new Option(name, name, name === folder, name === folder));
    select.onchange = () => go('mail/' + select.value);
    toolbar(select, open('Compose', 'mail/compose'));
    const messages = s.mail.filter((m) => m.folder === folder);
    if (!messages.length) panel.append(el('p', 'This folder is empty.'));
    for (const m of messages) {
      const person = ['Drafts', 'Sent'].includes(folder) ? m.to : m.from;
      panel.append(
        row(
          m.subject || 'Untitled draft',
          [person, !m.read ? 'Unread' : ''].filter(Boolean).join(' · '),
          open(m.folder === 'Drafts' ? 'Edit' : 'Read', 'mail/' + m.id)
        )
      );
    }
    return;
  }
  const msg = s.mail.find((m) => m.id === id);
  if (id !== 'compose' && !msg) return missing('mail');
  if (id === 'compose' || msg?.folder === 'Drafts' || mode === 'reply') {
    const draft = msg?.folder === 'Drafts' ? msg : null,
      reply = mode === 'reply' ? msg : null;
    const fields = [
      field('To', 'to', draft?.to || reply?.from || '', {
        type: 'email',
        required: false
      }),
      field(
        'Subject',
        'subject',
        draft?.subject || (reply ? 'Re: ' + reply.subject : ''),
        { required: false }
      ),
      field('Message', 'body', draft?.body || '', {
        type: 'textarea',
        maxlength: 6000,
        required: false
      })
    ];
    function persist(v, send) {
      if (!v.to && !v.subject && !v.body)
        return feedback('Write a message before saving.');
      if (send && (!v.to || !v.subject || !v.body))
        return feedback('Enter a recipient, subject and message to send.');
      const key = draft?.id || uid();
      change((st) => {
        const old = st.mail.find((x) => x.id === key);
        const next = {
          ...v,
          id: key,
          folder: send ? 'Sent' : 'Drafts',
          from: st.profile.email,
          date: day(),
          read: true
        };
        if (old?.folder === 'Drafts') Object.assign(old, next);
        else if (!old) st.mail.unshift(next);
      });
      go(send ? 'mail/Sent' : 'mail/Drafts');
    }
    const editor = form(
      fields,
      'Send in demo',
      (v) => persist(v, true),
      'mail'
    );
    editor.querySelector('.actions').prepend(
      action('Save draft', () => {
        const v = Object.fromEntries(new FormData(editor));
        for (const k of Object.keys(v)) v[k] = v[k].trim();
        persist(v, false);
      })
    );
    panel.append(editor);
    return;
  }
  if (!msg.read)
    change((st) => {
      const m = st.mail.find((x) => x.id === id);
      if (m) m.read = true;
    });
  panel.append(
    el('h3', msg.subject),
    el('p', 'From ' + msg.from + ' · To ' + msg.to),
    el('p', dateLabel(msg.date)),
    el('p', msg.body, 'prose')
  );
  const controls = [];
  if (msg.link) controls.push(open('Open related item', msg.link));
  if (msg.folder !== 'Sent') {
    controls.push(open('Reply', 'mail/' + id + '/reply'));
    const folder = msg.folder === 'Archive' ? 'Inbox' : 'Archive';
    controls.push(
      action(folder === 'Inbox' ? 'Move to inbox' : 'Archive', () => {
        change((st) => {
          const m = st.mail.find((x) => x.id === id);
          if (m) m.folder = folder;
        });
        go('mail/' + folder);
      })
    );
    controls.push(
      action('Mark unread', () => {
        change((st) => {
          const m = st.mail.find((x) => x.id === id);
          if (m) m.read = false;
        });
        go('mail/' + msg.folder);
      })
    );
  }
  toolbar(...controls, open('Back to folder', 'mail/' + msg.folder));
}
