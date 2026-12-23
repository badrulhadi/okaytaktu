<script lang="ts">
  import { formatRinggit } from '../lib/calc';
  import { app, hies, minimumWage, wages } from '../lib/state.svelte';
  import FactGrid from './FactGrid.svelte';

  // How much less a typical working woman earns than a typical working man.
  const gap = Math.round((1 - wages.bySex.female.median / wages.bySex.male.median) * 100);
  const nextFrom = $derived(
    new Date(`${minimumWage.next.from}-01`).toLocaleDateString(app.t.htmlLang === 'ms' ? 'ms-MY' : 'en-MY', {
      month: 'long',
      year: 'numeric',
    }),
  );

  const facts = $derived([
    { label: app.t.factSalary, value: formatRinggit(wages.median), note: app.t.factSalaryNote, tag: `DOSM ${wages.year}` },
    {
      label: app.t.factHousehold,
      value: formatRinggit(hies.national.median),
      note: app.t.factHouseholdNote,
      tag: `DOSM ${hies.year}`,
    },
    {
      label: app.t.factGap,
      value: app.t.factGapValue(gap),
      note: app.t.factGapNote(formatRinggit(wages.bySex.female.median), formatRinggit(wages.bySex.male.median)),
      tag: `DOSM ${wages.year}`,
    },
    {
      label: app.t.factMinWage,
      value: formatRinggit(minimumWage.monthly),
      note: `${app.t.factMinWageNote} ${app.t.factMinWageNext(formatRinggit(minimumWage.next.monthly), nextFrom)}`,
      tag: '',
    },
  ]);
</script>

<FactGrid title={app.t.factsKicker} {facts} />
