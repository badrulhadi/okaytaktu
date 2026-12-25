<script lang="ts">
  import AgeCard from './components/AgeCard.svelte';
  import BmiCard from './components/BmiCard.svelte';
  import EpfCard from './components/EpfCard.svelte';
  import FactsCard from './components/FactsCard.svelte';
  import GroupsCard from './components/GroupsCard.svelte';
  import HeightCard from './components/HeightCard.svelte';
  import IncomeForm from './components/IncomeForm.svelte';
  import SalaryCard from './components/SalaryCard.svelte';
  import PrivacyDialog from './components/PrivacyDialog.svelte';
  import ShareDialog from './components/ShareDialog.svelte';
  import SiteFooter from './components/SiteFooter.svelte';
  import SiteHeader from './components/SiteHeader.svelte';
  import SourcesDialog from './components/SourcesDialog.svelte';
  import Verdict from './components/Verdict.svelte';
  import { app } from './lib/state.svelte';

  app.init();

  $effect(() => {
    document.documentElement.lang = app.t.htmlLang;
    document.title = app.t.pageTitle;
  });
</script>

<div class="top">
  <SiteHeader />
</div>

<div class="wrap layout">
  <aside id="form-panel">
    <IncomeForm />
  </aside>
  <main id="results">
    <Verdict />
    <div class="cards">
      <SalaryCard />
      <AgeCard />
      <EpfCard />
      <BmiCard />
      <HeightCard />
      <GroupsCard />
      <div class="wide">
        <FactsCard />
      </div>
    </div>
  </main>
</div>

<SiteFooter />
<PrivacyDialog />
<SourcesDialog />
<ShareDialog />

<style>
  .top {
    background: var(--navy);
  }
  .layout {
    display: grid;
    grid-template-columns: 340px minmax(0, 1fr);
    gap: 20px;
    align-items: start;
    padding-block: 20px 32px;
  }
  /* The form stays in view while the results update beside it. */
  aside {
    position: sticky;
    top: 16px;
    /* Scrolls by itself when the form is taller than the screen. */
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    border-radius: 18px;
  }
  main {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    align-items: stretch;
  }
  .wide {
    grid-column: 1 / -1;
  }
  @media (max-width: 1100px) {
    .cards {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 760px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
      padding-block: 14px 24px;
      gap: 14px;
    }
    aside {
      position: static;
      max-height: none;
      overflow: visible;
    }
    main {
      scroll-margin-top: 12px;
    }
  }
</style>
