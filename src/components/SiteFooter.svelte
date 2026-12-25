<script lang="ts">
  import { app, basicSavings, body, groups, health, hies, minimumWage, poverty, wages } from '../lib/state.svelte';

  const pending = $derived(
    [!wages.verified && app.t.provisionalSalary, !groups.verified && app.t.provisionalGroups].filter(Boolean),
  );
</script>

<footer id="sources">
  <div class="wrap inner">
    <div class="wide">
      <h2>{app.t.sourcesTitle}</h2>
      <p>
        {app.t.sourcesBody(hies.year, wages.year)}
        <a href={hies.sourceUrl} rel="noreferrer">open.dosm.gov.my</a>
      </p>
      <p>
        {app.t.epfSource(basicSavings.year)}
        <a href={basicSavings.sourceUrl} rel="noreferrer">kwsp.gov.my</a>
      </p>
      <p>
        {app.t.povertySource(poverty.year)}
        <a href={poverty.sourceUrl} rel="noreferrer">dosm.gov.my</a>
      </p>
      <p>
        {app.t.minWageSource}
        <a href={minimumWage.sourceUrl} rel="noreferrer">P.U.(A) 376/2024</a>
      </p>
      <p>
        {app.t.heightSource(body.height.year)}
        <a href={body.height.sourceUrl} rel="noreferrer">iku.nih.gov.my</a>
      </p>
      <p>
        {app.t.bmiSource(body.bmi.year)}
        <a href={body.bmi.sourceUrl} rel="noreferrer">ncdrisc.org</a>
      </p>
      <p>
        {app.t.healthSource(health.year)}
        <a href={health.sourceUrl} rel="noreferrer">iku.nih.gov.my</a>
      </p>
      {#if pending.length}
        <p class="pending">{app.t.provisional} {pending.join(', ')}.</p>
      {/if}
    </div>
    <div>
      <h2>{app.t.adviceTitle}</h2>
      <p>{app.t.adviceBody}</p>
    </div>
    <div>
      <h2>{app.t.privacyFooter}</h2>
      <p><button type="button" class="link" aria-haspopup="dialog" onclick={() => (app.privacyOpen = true)}>{app.t.privacy}</button></p>
    </div>
  </div>
</footer>

<style>
  footer {
    background: var(--navy);
    color: var(--navy-soft);
    font-size: 14px;
  }
  .inner {
    padding-block: 24px;
    display: flex;
    flex-wrap: wrap;
    gap: 32px;
  }
  .inner > div {
    flex: 1 1 240px;
  }
  .inner > .wide {
    flex: 2 1 420px;
  }
  h2 {
    margin: 0 0 8px;
    font-size: 15px;
    color: var(--cream);
  }
  p {
    margin: 0;
  }
  .pending {
    margin-top: 8px;
    color: var(--yellow);
  }
  a,
  .link {
    color: var(--yellow);
  }
  .link {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    text-align: left;
    text-decoration: underline;
    cursor: pointer;
  }
</style>
