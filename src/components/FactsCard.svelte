<script lang="ts">
  import { formatRinggit } from '../lib/calc';
  import { app, health, minimumWage, wages } from '../lib/state.svelte';

  // How much less a typical working woman earns than a typical working man.
  const gap = Math.round((1 - wages.bySex.female.median / wages.bySex.male.median) * 100);
  const pct = (n: number) => `${Math.round(n)}%`;
  const nhms = `NHMS ${health.year}`;
  const nextFrom = $derived(
    new Date(`${minimumWage.next.from}-01`).toLocaleDateString(app.t.htmlLang === 'ms' ? 'ms-MY' : 'en-MY', {
      month: 'long',
      year: 'numeric',
    }),
  );

  const facts = $derived([
    { label: app.t.factSalary, value: formatRinggit(wages.median), note: app.t.factSalaryNote, tag: `DOSM ${wages.year}` },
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
    { label: app.t.factDiabetes, value: pct(health.diabetes.all), note: app.t.factDiabetesNote, tag: nhms },
    { label: app.t.factPressure, value: pct(health.highBloodPressure.all), note: app.t.factPressureNote, tag: nhms },
    {
      label: app.t.factWeight,
      value: pct(health.overweightOrObese.all),
      // One decimal: 44.5% would otherwise round up.
      note: app.t.factWeightNote(`${health.overweightOrObese.in2011}%`),
      tag: nhms,
    },
  ]);
</script>

<article class="card">
  <h2 class="kicker">{app.t.factsKicker}</h2>
  <dl>
    {#each facts as f (f.label)}
      <div>
        <dt>{f.label}</dt>
        <dd class="value">{f.value}</dd>
        <dd class="explain">{f.note}</dd>
        {#if f.tag}<dd class="tag">{f.tag}</dd>{/if}
      </div>
    {/each}
  </dl>
</article>

<style>
  dl {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }
  dl > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  dt {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-2);
  }
  .tag {
    margin-top: 2px;
    font-size: 11px;
    color: var(--ink-3);
  }
  dd {
    margin: 0;
  }
  .value {
    font-weight: 800;
    font-size: 26px;
    line-height: 1.1;
  }
  .explain {
    font-size: 13px;
    color: var(--ink-2);
    line-height: 1.4;
  }
  @media (max-width: 600px) {
    .value {
      font-size: 22px;
    }
  }
  @media (max-width: 900px) {
    dl {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
