<script lang="ts">
  import { bmi, epf, minimumWage, povertyLine } from '../data';
  import { PAY_OKAY_FROM } from '../lib/calc';
  import { formatRinggit } from '../lib/format';
  import { app } from '../lib/state.svelte';
  import Popup from './Popup.svelte';

  let howOpen = $state(false);

  const okay = $derived(app.checks.filter((c) => c.okay).length);
</script>

<section class="verdict" aria-live="polite">
  {#if app.hasVerdict}
    <span class="word">{app.t.verdict[app.verdict]}</span>
    <div class="detail">
      <p>{app.t.verdictCount(okay, app.checks.length)}</p>
      <ul>
        {#each app.checks as c (c.key)}
          <li class:okay={c.okay}>{app.t.checks[c.key]}: {c.okay ? app.t.checkOkay : app.t.checkLook}</li>
        {/each}
        {#if app.epfTarget !== null && !app.hasEpf}
          <li class="skipped">{app.t.checks.savings}: {app.t.checkAddEpf}</li>
        {/if}
      </ul>
      <button type="button" class="how" aria-haspopup="dialog" onclick={() => (howOpen = true)}>{app.t.verdictHow}</button>
    </div>
  {:else}
    <span class="word">{app.t.verdictNone}</span>
    <div class="detail"><p>{app.t.verdictNeed}</p></div>
  {/if}
</section>

<Popup
  bind:open={howOpen}
  title={app.t.verdictHow}
  points={app.t.verdictPoints({
    rank: PAY_OKAY_FROM,
    line: formatRinggit(povertyLine),
    min: formatRinggit(minimumWage.monthly),
    rising: app.verdictRising,
    epfUntil: epf.ages.to,
    bmi: bmi.cutoffs,
  })}
  note={app.t.verdictNote}
/>

<style>
  .verdict {
    background: var(--yellow);
    border-radius: 18px;
    padding: 16px 20px;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
    align-items: center;
  }
  .word {
    font-weight: 800;
    font-size: 34px;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .detail {
    flex: 1 1 320px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  p {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  li {
    padding: 4px 12px;
    border: 1.5px solid var(--navy);
    border-radius: 999px;
    font-size: 14px;
    font-weight: 700;
  }
  .okay {
    background: var(--navy);
    color: var(--yellow);
  }
  .skipped {
    border-style: dashed;
    font-weight: 500;
  }
  .how {
    align-self: flex-start;
    padding: 2px 0;
    border: 0;
    background: none;
    color: var(--navy);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  @media (max-width: 600px) {
    .verdict {
      padding: 12px 16px;
      border-radius: 14px;
    }
    .word {
      font-size: 26px;
    }
    p {
      font-size: 14px;
    }
    li {
      padding: 3px 10px;
      font-size: 13px;
    }
  }
</style>
