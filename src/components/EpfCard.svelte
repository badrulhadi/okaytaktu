<script lang="ts">
  import { epf } from '../data';
  import { formatRinggit } from '../lib/format';
  import { app } from '../lib/state.svelte';

  const target = $derived(app.epfTarget ?? 0);
  const above = $derived(app.epf >= target);
  const gap = $derived(Math.abs(app.epf - target));

  // One bar scaled so both the balance and the target fit, with the target marked.
  const scale = $derived(Math.max(app.epf, target) * 1.15 || 1);
  const pct = (v: number) => (v / scale) * 100;
</script>

<article class="card">
  <div class="card-head">
    <h2 class="kicker">{app.t.epfKicker}</h2>
    <span class="note">{epf.tag}</span>
  </div>

  {#if !app.hasAge}
    <p class="who">{app.t.epfNeedAge(epf.ages.from, epf.ages.to)}</p>
  {:else if app.epfTarget === null}
    <p class="who">{app.t.epfOutOfRange(epf.ages.from, epf.ages.to)}</p>
  {:else if !app.hasEpf}
    <p class="who">{app.t.epfTargetFor(app.age)} <b>{formatRinggit(target)}</b></p>
    <p class="line">{app.t.epfNeedBalance}</p>
  {:else}
    <p class="status" class:above>
      <span class="icon" aria-hidden="true">{above ? '✓' : '!'}</span>
      {above ? app.t.epfAboveTitle : app.t.epfBelowTitle}
    </p>
    <p class="who">{above ? app.t.epfAhead(formatRinggit(gap)) : app.t.epfShort(formatRinggit(gap))}</p>

    <div class="bar" aria-hidden="true">
      <span class="fill" class:above style:width="{pct(app.epf)}%"></span>
      <span class="target" style:left="{pct(target)}%"></span>
    </div>

    <dl>
      <div>
        <dt>{app.t.epfYours}</dt>
        <dd>{formatRinggit(app.epf)}</dd>
      </div>
      <div>
        <dt><i class="tick" aria-hidden="true"></i>{app.t.epfTargetFor(app.age)}</dt>
        <dd>{formatRinggit(target)}</dd>
      </div>
    </dl>
  {/if}
</article>

<style>
  .status {
    margin: 0;
    display: inline-flex;
    align-self: flex-start;
    align-items: center;
    gap: 10px;
    padding: 6px 16px 6px 6px;
    border-radius: 999px;
    background: var(--orange);
    color: #fff;
    font-weight: 800;
    font-size: 26px;
    line-height: 1.1;
  }
  .status.above {
    background: var(--navy);
    color: var(--yellow);
  }
  .icon {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #fff;
    color: var(--orange);
    font-size: 18px;
  }
  .above .icon {
    background: var(--yellow);
    color: var(--navy);
  }
  .who b {
    color: var(--navy);
  }
  .bar {
    position: relative;
    height: 16px;
    margin-top: 4px;
    border-radius: 999px;
    background: var(--sand);
  }
  .fill {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: 999px;
    background: var(--orange);
    transition: width 0.3s ease;
  }
  .fill.above {
    background: var(--navy);
  }
  .target {
    position: absolute;
    top: -5px;
    bottom: -5px;
    width: 4px;
    margin-left: -2px;
    border-radius: 2px;
    background: var(--yellow);
    box-shadow: 0 0 0 2px var(--navy);
    transition: left 0.3s ease;
  }
  dl {
    margin: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  dt {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--ink-3);
  }
  .tick {
    width: 4px;
    height: 12px;
    border-radius: 2px;
    background: var(--yellow);
    box-shadow: 0 0 0 1.5px var(--navy);
  }
  dd {
    margin: 0;
    font-weight: 800;
    font-size: 20px;
  }
  @media (max-width: 600px) {
    .status {
      font-size: 22px;
    }
    dd {
      font-size: 18px;
    }
  }
</style>
