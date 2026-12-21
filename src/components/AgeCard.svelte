<script lang="ts">
  import { closestAgeGroup, formatRinggit, middleHalf } from '../lib/calc';
  import { app, minimumWage, wages } from '../lib/state.svelte';

  const g = $derived(app.ageGroup);
  const model = $derived(g ? middleHalf(g.median, g.mean) : null);
  // The lognormal model has no wage floor, so for young and older groups its
  // 25th percentile lands below the legal minimum, which full-time employees
  // (the survey's coverage) shouldn't earn. Start the range at the minimum wage.
  const floored = $derived(!!model && model.low < minimumWage.monthly);
  const band = $derived(model ? { low: Math.max(model.low, minimumWage.monthly), high: model.high } : null);
  const middleText = $derived(
    g && band
      ? floored
        ? app.t.ageMiddleFromMin(g.label, formatRinggit(band.low), formatRinggit(band.high))
        : app.t.ageMiddle(g.label, formatRinggit(band.low), formatRinggit(band.high))
      : '',
  );
  const like = $derived(closestAgeGroup(app.salary, wages.ageGroups));

  // Strip range: wide enough for the middle half with room either side, and for the user's salary.
  const lo = $derived(band ? Math.max(0, Math.min(band.low * 0.6, app.salary * 0.9)) : 0);
  const hi = $derived(band ? Math.max(band.high * 1.3, app.salary * 1.1) : 1);
  const pos = (v: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
  const k = (v: number) => `RM${(v / 1000).toFixed(1)}k`;
</script>

<article class="card">
  <div class="card-head">
    <h2 class="kicker">{app.t.ageKicker}</h2>
    <span class="note">DOSM {wages.year}</span>
  </div>

  {#if !app.hasSalary}
    <p class="who">{app.t.verdictEmpty}</p>
  {:else if !app.hasAge}
    <p class="who">{app.t.ageNone}</p>
  {:else if !g || !band}
    <p class="who">{app.t.ageOutOfRange}</p>
  {:else}
    <p class="big">{app.t.top(app.ageTop)}</p>
    <p class="who">{app.t.ageWho(g.label)}</p>

    <div class="strip" role="img" aria-label="{app.t.ageStripLabel(g.label)}: {middleText}">
      <span class="you-label" style:left="{pos(app.salary)}%">{app.t.you}</span>
      <div class="track">
        <span class="middle" style:left="{pos(band.low)}%" style:width="{pos(band.high) - pos(band.low)}%"></span>
        <span class="typical" style:left="{pos(g.median)}%"></span>
        <span class="dot" style:left="{pos(app.salary)}%"></span>
      </div>
      <span class="edge" style:left="{pos(band.low)}%">{k(band.low)}</span>
      <span class="edge typ" style:left="{pos(g.median)}%">{app.t.ageTypical} {k(g.median)}</span>
      <span class="edge" style:left="{pos(band.high)}%">{k(band.high)}</span>
    </div>

    <p class="line">{middleText}</p>
    {#if like}
      <p class="like">{like === 'above' ? app.t.ageAboveAll : app.t.ageLike(like.label)}</p>
    {/if}
  {/if}
</article>

<style>
  .strip {
    position: relative;
    height: 74px;
    margin: 4px 6px 0;
  }
  .track {
    position: absolute;
    left: 0;
    right: 0;
    top: 26px;
    height: 14px;
    border-radius: 999px;
    background: var(--sand);
  }
  .middle {
    position: absolute;
    top: 0;
    bottom: 0;
    border-radius: 999px;
    background: var(--lilac);
    transition:
      left 0.3s ease,
      width 0.3s ease;
  }
  .typical {
    position: absolute;
    top: -4px;
    bottom: -4px;
    width: 3px;
    margin-left: -1.5px;
    background: var(--navy);
    border-radius: 2px;
  }
  .dot {
    position: absolute;
    top: 50%;
    width: 20px;
    height: 20px;
    margin: -10px 0 0 -10px;
    border-radius: 50%;
    background: var(--orange);
    border: 3px solid #fff;
    box-shadow: 0 0 0 1px var(--orange);
    transition: left 0.3s ease;
  }
  .you-label {
    position: absolute;
    top: 0;
    transform: translateX(-50%);
    font-size: 12px;
    font-weight: 800;
    color: var(--rust);
    transition: left 0.3s ease;
  }
  .edge {
    position: absolute;
    top: 48px;
    transform: translateX(-50%);
    font-size: 11px;
    color: var(--ink-3);
    white-space: nowrap;
  }
  /* "Typical" sits on its own line so it never collides with the edge labels. */
  .edge.typ {
    top: 60px;
    font-weight: 800;
    color: var(--navy);
  }
  .like {
    margin: 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--cream);
    font-weight: 700;
    font-size: 14px;
  }
</style>
