<script lang="ts">
  import { app, body } from '../lib/state.svelte';

  const max = $derived(Math.max(...(app.bmiBands ?? []).map((b) => b.share), 0.01));
</script>

<article class="card">
  <div class="card-head">
    <h2 class="kicker">{app.t.bmiKicker}</h2>
    {#if app.bmiBands}<span class="note">NCD-RisC {body.bmi.year}</span>{/if}
  </div>

  {#if app.isMinor}
    <p class="who">{app.t.bmiMinor}</p>
  {:else if !app.bmiValue}
    <p class="who">{app.t.bmiNeed}</p>
    <button type="button" class="add" onclick={() => app.openBody()}>{app.t.bodyAdd}</button>
  {:else}
    <p class="big">{app.bmiValue.toFixed(1)}</p>
    <p class="who">{app.t.bmiCategories[app.bmiCat]}</p>
    {#if app.normalWeight}
      <p class="line">{app.t.bmiRange(app.normalWeight.low, app.normalWeight.high)}</p>
    {/if}

    {#if app.sex && app.bmiBands}
      <div class="bands">
        <h3>{app.t.bmiBandsTitle(app.sex)}</h3>
        <ul>
          {#each app.bmiBands as b, i (b.from)}
            <li class:mine={i === app.bmiBand}>
              <span>{app.t.bmiBandLabel(b.from, b.to)}</span>
              <span class="bar" aria-hidden="true"><i style:width="{(b.share / max) * 100}%"></i></span>
              <span class="share">{Math.round(b.share * 100)}%</span>
              <span class="mark">{i === app.bmiBand ? app.t.you : ''}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
    <p class="note">{app.t.bmiNote}</p>
  {/if}
</article>

<style>
  h3 {
    margin: 0 0 6px;
    font-size: 13px;
    color: var(--ink-2);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  li {
    display: grid;
    grid-template-columns: 100px minmax(0, 1fr) 34px 34px;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--ink-2);
  }
  .bar {
    height: 12px;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--lilac);
  }
  .share {
    text-align: right;
  }
  .mine {
    font-weight: 800;
    color: var(--navy);
  }
  .mine .bar i {
    background: var(--orange);
  }
  .mark {
    font-size: 12px;
    color: var(--rust);
  }
</style>
