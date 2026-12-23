<script lang="ts">
  import { tick } from 'svelte';
  import { formatRinggit } from '../lib/calc';
  import { app } from '../lib/state.svelte';

  // The collapse only applies on phones (see the media query below); on wider
  // screens the form is always open beside the results.
  const summary = $derived(
    [
      app.hasAge ? app.t.summaryAge(app.age) : '',
      app.hasSalary ? app.t.summarySalary(formatRinggit(app.salary)) : '',
      app.hasEpf ? app.t.summaryEpf(formatRinggit(app.epf)) : '',
      app.bmiValue ? app.t.summaryBody(app.height, app.weight) : '',
    ].filter(Boolean),
  );

  let editButton: HTMLButtonElement | undefined = $state();
  let ageInput: HTMLInputElement | undefined = $state();

  async function collapse() {
    app.formCollapsed = true;
    await tick();
    editButton?.focus();
  }
  async function expand() {
    app.formCollapsed = false;
    await tick();
    ageInput?.focus();
  }
</script>

<form class="panel" class:collapsed={app.formCollapsed} aria-labelledby="page-title" onsubmit={(e) => e.preventDefault()}>
  <div class="intro">
    <h1 id="page-title">{app.t.headline} <span>{app.t.headlineAnswer}</span></h1>
    <p>{app.t.lede}</p>
  </div>

  <button
    type="button"
    class="summary"
    bind:this={editButton}
    aria-expanded="false"
    aria-controls="form-fields"
    onclick={expand}
  >
    <span class="chips">
      {#each summary as item (item)}
        <span class="chip">{item}</span>
      {:else}
        <span class="chip">{app.t.formEmpty}</span>
      {/each}
    </span>
    <span class="edit">
      {app.t.formEdit}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
    </span>
  </button>

  <div class="fields" id="form-fields">
    <!-- Age and salary share a row on phones; stacked on wider screens. -->
    <div class="pair">
    <div class="field age">
      <label for="age">{app.t.age}</label>
      <input id="age" class="plain" type="text" inputmode="numeric" autocomplete="off" maxlength="3" bind:this={ageInput} bind:value={app.ageText} />
    </div>

    <div class="field">
      <label for="salary">{app.t.salary}</label>
      <div class="money">
        <span aria-hidden="true">RM</span>
        <input id="salary" type="text" inputmode="numeric" autocomplete="off" bind:value={app.salaryText} aria-describedby="salary-help" />
      </div>
      <span class="help" id="salary-help">{app.t.salaryHelp}</span>
    </div>
    </div>

    <div class="field">
      <label for="epf">{app.t.epf}</label>
      <div class="money">
        <span aria-hidden="true">RM</span>
        <input id="epf" type="text" inputmode="numeric" autocomplete="off" bind:value={app.epfText} aria-describedby="epf-help" />
      </div>
      <span class="help" id="epf-help">{app.t.epfHelp}</span>
    </div>

    <!-- Folded by default so the form stays short. -->
    <details class="body" bind:open={app.bodyOpen}>
      <summary>{app.t.bodySection}</summary>
      <div class="body-fields">
        <fieldset aria-describedby="sex-help">
          <legend>{app.t.sex}</legend>
          <div class="seg">
            {#each ['male', 'female'] as const as s (s)}
              <label class:on={app.sex === s}>
                <input type="radio" name="sex" value={s} bind:group={app.sex} />
                {app.t.sexes[s]}
              </label>
            {/each}
          </div>
          <span class="help" id="sex-help">{app.t.sexHelp}</span>
        </fieldset>
        <div class="measures">
          <div class="field">
            <label for="height">{app.t.height}</label>
            <div class="money unit">
              <input id="height" type="text" inputmode="decimal" autocomplete="off" maxlength="6" bind:value={app.heightText} />
              <span>cm</span>
            </div>
          </div>
          <div class="field">
            <label for="weight">{app.t.weight}</label>
            <div class="money unit">
              <input id="weight" type="text" inputmode="decimal" autocomplete="off" maxlength="6" bind:value={app.weightText} />
              <span>kg</span>
            </div>
          </div>
        </div>
      </div>
    </details>

    <div class="buttons">
      <button type="button" class="random" onclick={() => app.randomize()}>{app.t.random}</button>
      <button type="button" class="reset" onclick={() => app.reset()}>{app.t.reset}</button>
    </div>

    <button type="button" class="privacy" aria-haspopup="dialog" onclick={() => (app.privacyOpen = true)}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      <span>{app.t.privacy}</span>
    </button>

    <button type="button" class="done" aria-expanded="true" aria-controls="form-fields" onclick={collapse}>
      {app.t.formDone}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
    </button>
  </div>
</form>

<style>
  .panel {
    background: var(--navy);
    color: var(--cream);
    border-radius: 18px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .intro {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  h1 {
    margin: 0;
    font-weight: 800;
    font-size: 28px;
    line-height: 1.05;
    letter-spacing: -0.02em;
  }
  h1 span {
    color: var(--yellow);
    white-space: nowrap;
  }
  .intro p {
    margin: 0;
    font-size: 14px;
    color: #dadcf0;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  label {
    font-weight: 700;
    font-size: 14px;
  }
  .help {
    font-size: 12px;
    color: var(--navy-soft);
  }
  .money,
  .plain {
    height: 48px;
    border: 2px solid var(--yellow);
    border-radius: 10px;
    background: var(--cream);
    color: var(--navy);
  }
  .money {
    display: flex;
    align-items: center;
    overflow: hidden;
  }
  .money:focus-within {
    outline: 3px solid var(--orange);
    outline-offset: 2px;
  }
  .money span {
    padding: 0 8px 0 12px;
    font-weight: 800;
    color: var(--ink-3);
  }
  .money input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    background: transparent;
    font-size: 20px;
    font-weight: 800;
    color: var(--navy);
    padding: 0 10px 0 0;
  }
  .money input:focus-visible {
    outline: none;
  }
  .age .plain {
    width: 96px;
  }
  .plain {
    padding: 0 12px;
    font-size: 20px;
    font-weight: 800;
  }
  .body {
    border-block: 1px solid var(--navy-line);
    padding-block: 8px;
  }
  summary {
    min-height: 28px;
    font-weight: 700;
    font-size: 14px;
    line-height: 28px;
    color: var(--yellow);
    cursor: pointer;
  }
  .body-fields {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-block: 8px 4px;
  }
  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }
  legend {
    padding: 0 0 4px;
    font-weight: 700;
    font-size: 14px;
  }
  .seg,
  .measures {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .seg {
    margin-bottom: 4px;
  }
  .seg label {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 42px;
    border: 2px solid var(--navy-line);
    border-radius: 10px;
    cursor: pointer;
  }
  .seg label.on {
    background: var(--yellow);
    border-color: var(--yellow);
    color: var(--navy);
  }
  .seg label:focus-within {
    outline: 3px solid var(--orange);
    outline-offset: 2px;
  }
  .seg input {
    position: absolute;
    opacity: 0;
  }
  .unit input {
    padding: 0 0 0 12px;
  }
  .unit span {
    padding: 0 12px 0 4px;
  }
  .buttons {
    display: flex;
    gap: 8px;
  }
  .random {
    flex: 1;
    min-height: 44px;
    border-radius: 999px;
    border: 0;
    background: var(--yellow);
    color: var(--navy);
    font-weight: 800;
    cursor: pointer;
  }
  .reset {
    min-height: 44px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid var(--navy-line);
    background: transparent;
    color: var(--cream);
    font-weight: 600;
    cursor: pointer;
  }
  .privacy {
    align-self: flex-start;
    margin: 0;
    padding: 2px 0;
    border: 0;
    background: none;
    display: flex;
    gap: 6px;
    align-items: center;
    font: inherit;
    font-size: 12px;
    text-align: left;
    color: var(--navy-soft);
    cursor: pointer;
  }
  .privacy span {
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .privacy:hover {
    color: var(--yellow);
  }
  .fields,
  .pair {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  /* Summary and Done exist for phones only. */
  .summary,
  .done {
    display: none;
  }
  @media (max-width: 760px) {
    .panel {
      padding: 16px;
      gap: 10px;
      border-radius: 14px;
    }
    h1 {
      font-size: 22px;
    }
    .intro {
      gap: 4px;
    }
    .intro p {
      font-size: 13px;
    }
    .fields {
      gap: 10px;
    }
    .pair {
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr);
      align-items: start;
      gap: 10px;
    }
    label {
      font-size: 13px;
    }
    .field {
      gap: 3px;
    }
    .money,
    .plain {
      height: 42px;
    }
    .money input,
    .plain {
      font-size: 17px;
    }
    .age .plain {
      width: 100%;
    }
    .random,
    .reset {
      min-height: 40px;
      font-size: 15px;
    }
    .done {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 40px;
      border-radius: 999px;
      border: 1px solid var(--navy-line);
      background: transparent;
      color: var(--cream);
      font-weight: 700;
      cursor: pointer;
    }
    .collapsed {
      gap: 10px;
    }
    .collapsed .intro p,
    .collapsed .fields {
      display: none;
    }
    .collapsed .summary {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 8px 8px 10px;
      border: 2px solid var(--yellow);
      border-radius: 12px;
      background: var(--cream);
      color: var(--navy);
      text-align: left;
      cursor: pointer;
    }
    .collapsed h1 {
      font-size: 20px;
    }
  }
  .chips {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 6px;
  }
  .chip {
    font-weight: 800;
    font-size: 14px;
  }
  .chip + .chip::before {
    content: '·';
    margin-right: 6px;
    color: var(--ink-3);
  }
  .edit {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    background: var(--navy);
    color: var(--yellow);
    font-weight: 800;
    font-size: 14px;
  }
</style>
