import es from './legal/es.ts';

export const sections = ['terms', 'privacy', 'cookies'] as const;
export const owner = {
  operator: '', operatorContact: '', controller: '', privacyContact: '',
};
export const profile = { dark: false, viewTransitions: false, windowSeconds: 0 };
export const license = { name: '', reserved: false };

type Section = { title: string; parts: readonly (readonly [string, string])[] };
type Copy = Record<keyof Omit<typeof es, typeof sections[number]>, string>
  & Record<typeof sections[number], Section>;

export function notice(copy: Copy, translated = true) {
  return {
    copy, translated, approved: false, reviewed: '',
    basis: '', recipientsAndTransfers: '', retention: '', jurisdiction: '',
  };
}

export const notices: Record<string, ReturnType<typeof notice>> = {
  es: notice(es),
};

export function ready(entry: ReturnType<typeof notice>) {
  const { approved, translated, reviewed, copy, ...details } = entry;
  const valid = (s: string) => typeof s === 'string' && s.trim().length > 0
    && !/example|ejemplo|placeholder|localhost|\.invalid\b|\.test\b|\bpendiente\b|borrador|draft|\btodo:|\{\{|<[^>]+>/i.test(s);
  const date = new Date(reviewed);
  const channel = (s: string) => valid(s) && /^(?:[^@\s]+@[^@\s]+\.[^@\s]+|https:\/\/[^/\s]+\.[^/\s]+(?:\/\S*)?)$/.test(s);
  return channel(owner.operatorContact) && channel(owner.privacyContact)
    && approved === true && translated === true && /^\d{4}-\d\d-\d\d$/.test(reviewed)
    && date.getTime() <= Date.now() && date.toISOString().startsWith(reviewed)
    && [owner.operator, owner.operatorContact, owner.controller, owner.privacyContact,
      details.basis, details.recipientsAndTransfers, details.retention, details.jurisdiction,
      copy.title, copy.summary, copy.operator, copy.controller, copy.date].every(valid)
    && (!profile.viewTransitions || valid(copy.scroll))
    && sections.every((id, index) => valid(copy[id].title)
      && copy[id].parts.length === [5, 6, 3][index]
      && copy[id].parts.every(([title, body]) => valid(title) && valid(body)));
}
