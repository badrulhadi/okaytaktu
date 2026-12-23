<script lang="ts">
  import { app } from '../lib/state.svelte';
</script>

<section class="verdict" aria-live="polite">
  <span class="word">{app.hasVerdict ? app.t.verdict[app.verdict] : app.t.verdictNone}</span>
  <p>
    {app.hasVerdict
      ? app.t.verdictSummary(
          app.salaryOutOf100,
          app.ageGroup ? { n: app.ageOutOf100, label: app.ageGroup.label } : null,
        )
      : app.t.verdictNeed}
    {#if app.hasVerdict && app.verdictRising}
      <span class="rising">{app.t.verdictRising}</span>
    {/if}
  </p>
</section>

<style>
  .rising {
    display: block;
    margin-top: 4px;
    font-weight: 500;
  }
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
  p {
    flex: 1 1 280px;
    margin: 0;
    font-size: 16px;
    font-weight: 600;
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
  }
</style>
