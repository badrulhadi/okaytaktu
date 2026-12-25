<script lang="ts">
  import { formatRinggit } from '../lib/calc';
  import { canvasToFile, drawShareCard, loadImageFonts, type ShareCard, type ShareRow } from '../lib/shareImage';
  import { app, body, wages } from '../lib/state.svelte';

  let dialog: HTMLDialogElement;
  let canvas = $state<HTMLCanvasElement>();
  let opener: Element | null = null;
  let status = $state('');
  let fontsReady: Promise<void> | null = null;

  // What goes on the image. Ranks and the EPF status are on by default (EPF
  // only shows above/below target, never the balance). The salary amount and
  // BMI are the most personal, so the user has to tick them.
  let withOverall = $state(true);
  let withSalary = $state(true);
  let withAge = $state(true);
  let withEpf = $state(true);
  let withHeight = $state(true);
  let withBmi = $state(false);
  let withAmount = $state(false);

  const canAge = $derived(!!app.ageGroup);
  const canEpf = $derived(app.hasEpf && app.epfTarget !== null);
  const site = $derived(app.siteUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''));

  const card: ShareCard = $derived.by(() => {
    const rows: ShareRow[] = [];
    if (withSalary || withAmount) {
      const parts = [app.t.salaryWho];
      if (withAmount) parts.push(app.t.imgAmount(formatRinggit(app.salary)));
      rows.push({ big: withSalary ? app.t.top(app.salaryTop) : formatRinggit(app.salary), label: parts.join(' · ') });
    }
    if (withAge && app.ageGroup) rows.push({ big: app.t.top(app.ageTop), label: app.t.ageWho(app.ageGroup.label) });
    if (withEpf && canEpf && app.epfTarget !== null) {
      const above = app.epf >= app.epfTarget;
      rows.push({
        big: above ? app.t.epfAboveTitle : app.t.epfBelowTitle,
        label: `${above ? app.t.imgEpfAbove : app.t.imgEpfBelow} ${app.t.imgEpfFor(app.age)}`,
        pill: above ? 'above' : 'below',
      });
    }
    if (withHeight) rows.push({ big: app.t.heightBig(app.heightOutOf100), label: app.t.imgHeight(app.sex) });
    if (withBmi) rows.push({ big: `BMI ${app.bmiValue.toFixed(1)}`, label: app.t.bmiCategories[app.bmiCat] });
    const sources: string[] = [];
    if (withOverall || withSalary || withAge) sources.push(`DOSM ${wages.year}`);
    if (withHeight) sources.push(`NHMS ${body.height.year}`);
    return {
      tagline: app.t.tagline,
      verdict: withOverall ? app.t.verdict[app.verdict] : null, // the word only: a count makes the BMI check easier to work out
      rows,
      footer: app.t.imgFooter(sources),
      url: site,
    };
  });

  // Open and close the native modal from app.shareOpen.
  $effect(() => {
    if (app.shareOpen && !dialog.open) {
      opener = document.activeElement;
      status = '';
      dialog.showModal();
    } else if (!app.shareOpen && dialog.open) {
      dialog.close();
    }
  });

  // Redraw the preview whenever the choices, language or numbers change.
  $effect(() => {
    if (!app.shareOpen || !app.formValid || !canvas) return;
    const c = card;
    const target = canvas;
    fontsReady ??= loadImageFonts();
    fontsReady.then(() => drawShareCard(target, c));
  });

  function onclose() {
    app.shareOpen = false;
    if (opener instanceof HTMLElement) opener.focus();
  }

  function onclick(e: MouseEvent) {
    if (e.target === dialog) app.shareOpen = false;
  }

  function flash(text: string) {
    status = text;
    setTimeout(() => (status = ''), 2500);
  }

  async function imageFile() {
    if (!canvas) return null;
    await fontsReady;
    drawShareCard(canvas, card);
    return canvasToFile(canvas, 'okaytak.png');
  }

  function save(file: File) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Puts the site link on the clipboard; true if it worked. */
  async function copyLink(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(app.siteUrl());
      return true;
    } catch {
      return false;
    }
  }

  /**
   * One button for everything: the image (when there is a result) and the
   * site link go out together in the share sheet. Where a browser can't share
   * files (most desktops), the image is saved and the link copied instead.
   */
  async function shareAll() {
    const url = app.siteUrl();
    const file = app.formValid ? await imageFile() : null;
    if (navigator.share) {
      const data: ShareData = file ? { files: [file], text: `${app.t.shareText} ${url}` } : { text: app.t.shareText, url };
      if (!navigator.canShare || navigator.canShare(data)) {
        try {
          await navigator.share(data);
          return;
        } catch (e) {
          if ((e as DOMException).name === 'AbortError') return;
        }
      }
    }
    if (file) save(file);
    const copied = await copyLink();
    if (copied) flash(file ? app.t.shareSavedCopied : app.t.shareCopied);
    else if (!file) window.prompt(app.t.shareLinkNote, url);
  }

  async function saveImage() {
    const file = await imageFile();
    if (file) save(file);
  }
</script>

<dialog bind:this={dialog} aria-labelledby="share-title" {onclose} {onclick}>
  <div class="sheet">
    <div class="head">
      <h2 id="share-title">{app.t.shareTitle}</h2>
      <button type="button" class="close" aria-label={app.t.privacyClose} onclick={() => (app.shareOpen = false)}>✕</button>
    </div>

    {#if app.formValid}
      <p class="intro">{app.t.shareIntro}</p>
      <div class="body">
        <canvas bind:this={canvas} class="preview" aria-label={app.t.sharePreview}></canvas>
        <fieldset>
          <label><input type="checkbox" bind:checked={withOverall} /> {app.t.shareOverall}</label>
          <label><input type="checkbox" bind:checked={withSalary} /> {app.t.shareSalary}</label>
          <label class:off={!canAge}><input type="checkbox" bind:checked={withAge} disabled={!canAge} /> {app.t.shareAge}</label>
          <label class:off={!canEpf}>
            <input type="checkbox" checked={withEpf && canEpf} onchange={(e) => (withEpf = e.currentTarget.checked)} disabled={!canEpf} />
            <span>{app.t.shareEpf}{#if !canEpf}<small>{app.t.shareEpfNeed}</small>{/if}</span>
          </label>
          <label><input type="checkbox" bind:checked={withHeight} /> {app.t.shareHeight}</label>
          <label><input type="checkbox" bind:checked={withBmi} /> {app.t.shareBmi}</label>
          <label><input type="checkbox" bind:checked={withAmount} /> {app.t.shareAmount}</label>
        </fieldset>
      </div>
    {:else}
      <p class="intro">{app.t.shareNeedForm}</p>
    {/if}

    <div class="actions">
      <button type="button" class="primary" onclick={shareAll}>{app.t.share}</button>
      {#if app.formValid}
        <button type="button" class="secondary" onclick={saveImage}>{app.t.shareSave}</button>
      {/if}
    </div>
    <p class="link-note">{app.t.shareLinkNote}</p>
    <p class="status" role="status">{status}</p>
  </div>
</dialog>

<style>
  dialog {
    width: min(720px, calc(100vw - 32px));
    max-height: calc(100dvh - 48px);
    padding: 0;
    border: 0;
    border-radius: 18px;
    background: var(--cream);
    color: var(--navy);
    box-shadow: 0 20px 60px rgb(27 31 59 / 0.35);
  }
  dialog::backdrop {
    background: rgb(27 31 59 / 0.55);
  }
  .sheet {
    padding: 20px 24px 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  h2 {
    margin: 0;
    font-size: 20px;
  }
  .close {
    flex: none;
    width: 32px;
    height: 32px;
    border: 1.5px solid var(--navy);
    border-radius: 50%;
    background: transparent;
    color: var(--navy);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
  }
  .intro {
    margin: 0;
    font-size: 14px;
    color: var(--ink-2);
  }
  .body {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 20px;
    align-items: start;
  }
  .preview {
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 5;
    border-radius: 12px;
    background: var(--navy);
    box-shadow: 0 4px 16px rgb(27 31 59 / 0.2);
  }
  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  fieldset label {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid var(--sand);
    border-radius: 10px;
    background: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  fieldset input {
    width: 18px;
    height: 18px;
    accent-color: var(--navy);
  }
  .off {
    color: var(--ink-3);
    cursor: not-allowed;
  }
  .off input {
    opacity: 0.45;
  }
  fieldset small {
    display: block;
    font-size: 12px;
    font-weight: 500;
  }
  .actions {
    display: flex;
    gap: 8px;
  }
  .primary,
  .secondary {
    min-height: 44px;
    padding: 0 18px;
    border-radius: 999px;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
  }
  .primary {
    flex: 1;
    border: 0;
    background: var(--navy);
    color: var(--yellow);
  }
  .secondary {
    border: 1.5px solid var(--navy);
    background: transparent;
    color: var(--navy);
  }
  .link-note {
    margin: 0;
    font-size: 13px;
    color: var(--ink-2);
  }
  .status {
    margin: 0;
    min-height: 1em;
    font-size: 13px;
    font-weight: 700;
    color: var(--rust);
  }
  /* Phones: a sheet from the bottom, preview above the choices. */
  @media (max-width: 760px) {
    dialog {
      width: 100vw;
      max-width: 100vw;
      margin: auto 0 0;
      border-radius: 18px 18px 0 0;
      max-height: 92dvh;
    }
    .sheet {
      padding: 16px;
      gap: 10px;
    }
    .body {
      grid-template-columns: 120px minmax(0, 1fr);
      gap: 12px;
    }
    fieldset label {
      min-height: 36px;
      font-size: 13px;
      padding: 0 10px;
      gap: 8px;
    }
  }
</style>
