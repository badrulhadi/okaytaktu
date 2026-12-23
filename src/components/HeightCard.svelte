<script lang="ts">
  import { app, body } from '../lib/state.svelte';

  // The track runs from three spreads below the average to three above.
  const pos = $derived.by(() => {
    const s = app.heightStats;
    return s ? Math.min(98, Math.max(2, ((app.height - s.mean) / (6 * s.sd)) * 100 + 50)) : 50;
  });
</script>

<article class="card">
  <div class="card-head">
    <h2 class="kicker">{app.t.heightKicker}</h2>
    <span class="note">NHMS {body.height.year}</span>
  </div>

  {#if app.sex && app.heightStats}
    {@const avg = app.heightStats.mean.toFixed(1)}
    <p class="big">{app.t.heightBig(app.heightOutOf100)}</p>
    <p class="who">{app.t.heightWho(app.sex)}</p>
    <div class="strip" role="img" aria-label={app.t.heightStripLabel(app.height, avg)}>
      <span class="you" style:left="{pos}%">{app.t.you}</span>
      <div class="track">
        <span class="avg"></span>
        <span class="dot" style:left="{pos}%"></span>
      </div>
      <span class="avg-label">{app.t.heightAvg} {avg} cm</span>
    </div>
    <p class="line">{app.t.heightLine(app.sex, avg)}</p>
  {:else}
    <p class="who">{app.t.heightNeed}</p>
    <button type="button" class="add" onclick={() => app.openBody()}>{app.t.bodyAdd}</button>
  {/if}
</article>

<style>
  .strip {
    position: relative;
    padding-block: 24px 22px;
    font-size: 12px;
  }
  .track {
    position: relative;
    height: 12px;
    border-radius: 999px;
    background: var(--lilac);
  }
  .you,
  .avg-label {
    position: absolute;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  .you {
    top: 0;
    font-weight: 800;
    color: var(--rust);
  }
  .avg-label {
    left: 50%;
    bottom: 0;
    color: var(--ink-3);
  }
  .avg {
    position: absolute;
    left: 50%;
    top: -4px;
    bottom: -4px;
    width: 3px;
    margin-left: -1.5px;
    background: var(--navy);
  }
  .dot {
    position: absolute;
    top: 50%;
    width: 20px;
    height: 20px;
    margin: -10px 0 0 -10px;
    border-radius: 50%;
    border: 3px solid #fff;
    background: var(--orange);
    box-shadow: 0 0 0 1.5px var(--orange);
    transition: left 0.3s ease;
  }
</style>
