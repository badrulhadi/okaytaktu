<script lang="ts">
  import { wages } from '../data';
  import { formatRinggit, ratio } from '../lib/format';
  import { app } from '../lib/state.svelte';

  // 100 workers ranked by pay: 5 rows of 20, lowest earners in the bottom row,
  // highest in the top row. Dot i is the worker with i people earning less.
  const rows = [4, 3, 2, 1, 0].map((r) => Array.from({ length: 20 }, (_, c) => r * 20 + c));
</script>

<article class="card dark">
  <div class="card-head">
    <h2 class="kicker">{app.t.salaryKicker}</h2>
    <span class="note">{wages.tag}</span>
  </div>
  {#if app.hasSalary}
    <p class="big">{app.t.top(app.salaryTop)}</p>
    <p class="who">{app.t.salaryWho}</p>
  {:else}
    <p class="who">{app.t.verdictEmpty}</p>
  {/if}

  <div class="dots" role="img" aria-label={app.t.dotsLabel(app.salaryOutOf100)}>
    {#each rows as row, r (r)}
      <span class="row-label" aria-hidden="true">{r === 0 ? app.t.rowTop : r === 4 ? app.t.rowBottom : ''}</span>
      {#each row as i (i)}
        <span
          class="dot"
          class:less={app.hasSalary && i < app.salaryOutOf100}
          class:you={app.hasSalary && i === app.salaryOutOf100}
        ></span>
      {/each}
    {/each}
  </div>
  <ul class="legend">
    <li><span class="dot less"></span>{app.t.earnLess}</li>
    <li><span class="dot you"></span>{app.t.you}</li>
    <li><span class="dot"></span>{app.t.earnMore}</li>
  </ul>

  {#if app.hasSalary}
    <p class="scope">{app.t.salaryScope}</p>
    <p class="line">{app.t.salaryLine(ratio(app.salary, wages.median), formatRinggit(wages.median))}</p>
  {/if}
</article>

<style>
  .dark {
    background: var(--navy);
    border-color: var(--navy);
    color: var(--cream);
  }
  .dark .kicker {
    color: var(--yellow);
  }
  .dark .note,
  .dark .who,
  .dark .line {
    color: var(--navy-soft);
  }
  .dark .who {
    color: #dadcf0;
  }
  .dots {
    display: grid;
    grid-template-columns: auto repeat(20, minmax(0, 1fr));
    align-items: center;
    gap: 4px;
    margin-top: 4px;
  }
  .dot {
    display: block;
    aspect-ratio: 1;
    border-radius: 50%;
    border: 1.5px solid var(--navy-line);
    transition: background-color 0.2s;
  }
  .less {
    background: var(--cream);
    border-color: var(--cream);
  }
  .you {
    background: var(--orange);
    border-color: var(--orange);
  }
  .row-label {
    padding-right: 6px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--navy-soft);
    white-space: nowrap;
  }
  /* On phones the labels wrap to two short lines so the dots keep their size. */
  @media (max-width: 480px) {
    .row-label {
      width: min-content;
      white-space: normal;
      font-size: 10px;
      padding-right: 4px;
    }
  }
  .scope {
    margin: 0;
    font-size: 12px;
    color: var(--navy-soft);
  }
  .legend {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 12px;
    color: var(--navy-soft);
  }
  .legend li {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
  .legend .dot {
    width: 10px;
  }
</style>
