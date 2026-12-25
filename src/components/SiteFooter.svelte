<script lang="ts">
  import { app } from '../lib/state.svelte';
</script>

<footer>
  <div class="wrap inner">
    <div>
      <h2>{app.t.sourcesTitle}</h2>
      <p>{app.t.sourcesShort}</p>
      <p><button type="button" class="link" aria-haspopup="dialog" onclick={() => (app.sourcesOpen = true)}>{app.t.sourcesAll}</button></p>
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
  h2 {
    margin: 0 0 8px;
    font-size: 15px;
    color: var(--cream);
  }
  p {
    margin: 0;
  }
  .link {
    color: var(--yellow);
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    text-align: left;
    text-decoration: underline;
    cursor: pointer;
  }
</style>
