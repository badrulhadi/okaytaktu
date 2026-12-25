<script lang="ts">
  import { health, minimumWage, wages } from '../data';
  import { formatRinggit, monthYear } from '../lib/format';
  import { app } from '../lib/state.svelte';

  // How much less a typical working woman earns than a typical working man.
  const gap = Math.round((1 - wages.bySex.female.median / wages.bySex.male.median) * 100);
  const pct = (n: number) => `${Math.round(n)}%`;
  /** Of the people who have it, how many in 5 don't know. */
  const unaware = (f: { all: number; unaware: number }) => app.t.factUnaware(Math.round((f.unaware / f.all) * 5));
  const { before } = health.overweightOrObese;
  /** The next minimum wage, while one is known. */
  const rise = $derived.by(() => {
    const { next } = minimumWage;
    if (!next) return '';
    const remark = [next.announcedIn?.[app.lang], next.exception?.[app.lang]].filter(Boolean).join('; ');
    return app.t.factMinWageNext(formatRinggit(next.monthly), monthYear(next.from, app.lang), remark);
  });

  const facts = $derived([
    { label: app.t.factSalary, value: formatRinggit(wages.median), note: app.t.factSalaryNote, tag: wages.tag },
    {
      label: app.t.factGap,
      value: app.t.factGapValue(gap),
      note: app.t.factGapNote(formatRinggit(wages.bySex.female.median), formatRinggit(wages.bySex.male.median)),
      tag: wages.tag,
    },
    {
      label: app.t.factMinWage,
      value: formatRinggit(minimumWage.monthly),
      note: `${app.t.factMinWageNote} ${rise}`.trim(),
      tag: '',
    },
    { label: app.t.factDiabetes, value: pct(health.diabetes.all), note: unaware(health.diabetes), tag: health.tag },
    { label: app.t.factPressure, value: pct(health.highBloodPressure.all), note: unaware(health.highBloodPressure), tag: health.tag },
    {
      label: app.t.factWeight,
      value: pct(health.overweightOrObese.all),
      // One decimal: 44.5% would otherwise round up.
      note: app.t.factWeightNote(`${before.all}%`, before.year),
      tag: health.tag,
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
