<script lang="ts">
  import { incomeGroups as groups, povertyLine } from '../data';
  import { formatRinggit } from '../lib/format';
  import { app } from '../lib/state.svelte';

  const k = (v: number) => `RM${(v / 1000).toFixed(v % 1000 ? 2 : 0)}k`;
</script>

<article class="card">
  <h2 class="kicker">{app.t.groupsKicker}</h2>
  <p class="line">{app.t.groupsBody}</p>

  <div class="bar" aria-hidden="true">
    <div class="seg b40" class:mine={app.soleEarnerGroup === 'B40'}>B40</div>
    <div class="seg m40" class:mine={app.soleEarnerGroup === 'M40'}>M40</div>
    <div class="seg t20" class:mine={app.soleEarnerGroup === 'T20'}>T20</div>
  </div>
  <div class="cuts">
    <span>{app.t.b40Range(k(groups.b40Below))}</span>
    <span>{k(groups.b40Below)} – {k(groups.t20From)}</span>
    <span>{app.t.t20Range(k(groups.t20From))}</span>
  </div>
  <p class="visually-hidden">
    B40: {app.t.b40Range(formatRinggit(groups.b40Below))}. M40: {formatRinggit(groups.b40Below)} – {formatRinggit(groups.t20From - 1)}.
    T20: {app.t.t20Range(formatRinggit(groups.t20From))}.
  </p>

  {#if app.soleEarnerGroup}
    <p class="sole">{app.t.soleEarner(app.soleEarnerGroup)}</p>
    {#if app.soleEarnerPoor}
      <p class="line">{app.t.soleEarnerPoor(formatRinggit(povertyLine))}</p>
    {/if}
  {/if}
</article>

<style>
  .bar,
  .cuts {
    display: grid;
    grid-template-columns: 2fr 2fr 1fr;
  }
  .bar {
    height: 34px;
    border-radius: 8px;
    overflow: hidden;
    font-weight: 800;
    font-size: 13px;
  }
  .seg {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .b40 {
    background: var(--sand);
  }
  .m40 {
    background: var(--lilac);
  }
  .t20 {
    background: var(--navy);
    color: var(--cream);
  }
  /* The band a sole earner's household would fall in. */
  .seg.mine {
    box-shadow: inset 0 0 0 3px var(--orange);
  }
  .cuts {
    font-size: 11px;
    color: var(--ink-3);
    text-align: center;
  }
  .sole {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
  }
</style>
