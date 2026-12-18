const fields = [
  {
    name: 'timing',
    label: '導入希望時期',
    choices: ['3か月以内', '半年以内', '1年以内', '来年度以降'],
  },
  {
    name: 'stage',
    label: '検討状況',
    choices: ['情報収集中', '社内提案の準備中', '予算申請中', '予算確保済み・発注先を選定中'],
  },
] as const;

export function withScope(message: string, data: FormData) {
  const details = fields.flatMap(({ name, label }) => {
    const choice = data.get(name);
    return choice ? [label + '　' + choice] : [];
  });
  return details.length ? [message, '', ...details].join('\n') : message;
}

export default function ProjectScope({ dark = false }: { dark?: boolean }) {
  return (
    <fieldset
      className={dark ? 'grid gap-3' : 'mt-4 grid gap-4 text-sm font-medium text-slate-700'}
    >
      {fields.map(({ name, label, choices }) => (
        <label key={name} className="grid min-w-0 gap-2">
          {label}（任意）
          <select
            name={name}
            defaultValue=""
            className={
              dark
                ? undefined
                : 'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-3 text-base'
            }
          >
            <option value="">未定・相談して決めたい</option>
            {choices.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
    </fieldset>
  );
}
