<script lang="ts">
  import { app } from '../lib/state.svelte';
</script>

<header class="wrap bar">
  <div class="brand">
    <span class="logo">OKAYTAK<span class="q">?</span></span>
    <span class="tagline">{app.t.tagline}</span>
  </div>
  <div class="actions">
    <div class="lang" role="group" aria-label={app.t.languageGroup}>
      <button type="button" aria-pressed={app.lang === 'en'} onclick={() => app.setLang('en')}>EN</button>
      <button type="button" aria-pressed={app.lang === 'ms'} onclick={() => app.setLang('ms')}>BM</button>
    </div>
    <button type="button" class="link" aria-haspopup="dialog" onclick={() => (app.sourcesOpen = true)}>{app.t.sources}</button>
    <button type="button" class="share" aria-haspopup="dialog" onclick={() => (app.shareOpen = true)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
      </svg>
      {app.t.share}
    </button>
  </div>
</header>

<style>
  .bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-block: 10px;
    color: var(--cream);
  }
  .logo {
    font-weight: 800;
    font-size: 22px;
    letter-spacing: -0.01em;
  }
  .q {
    color: var(--yellow);
  }
  .brand {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    column-gap: 12px;
    row-gap: 2px;
  }
  .tagline {
    font-size: 15px;
    font-weight: 600;
    color: var(--navy-soft);
  }
  /* Phones: the tagline sits under the logo. */
  @media (max-width: 560px) {
    .bar {
      gap: 8px;
      padding-block: 8px;
    }
    .logo {
      font-size: 20px;
    }
    .lang button {
      min-width: 42px;
      min-height: 34px;
    }
    .link,
    .share {
      min-height: 36px;
    }
    .share {
      padding: 0 14px;
    }
    .brand {
      flex-direction: column;
      align-items: flex-start;
    }
    .tagline {
      font-size: 13px;
    }
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    position: relative;
  }
  .lang {
    display: inline-flex;
    padding: 3px;
    border: 1px solid var(--navy-line);
    border-radius: 999px;
  }
  .lang button {
    min-width: 48px;
    min-height: 40px;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    font-weight: 700;
    background: transparent;
    color: var(--cream);
  }
  .lang button[aria-pressed='true'] {
    background: var(--yellow);
    color: var(--navy);
  }
  .link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 12px;
    border: 0;
    background: none;
    color: var(--cream);
    font: inherit;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
  }
  .share {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 18px;
    border-radius: 999px;
    border: 1px solid var(--navy-line);
    background: transparent;
    color: var(--cream);
    font-weight: 700;
    cursor: pointer;
  }
</style>
