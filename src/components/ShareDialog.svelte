<script lang="ts">
  import { height, wages } from '../data';
  import { formatRinggit } from '../lib/format';
  import { canvasToFile, drawShareCard, loadImageFonts, type ShareCard, type ShareRow } from '../lib/shareImage';
  import { app } from '../lib/state.svelte';
  import Modal from './Modal.svelte';

  let canvas = $state<HTMLCanvasElement>();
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
    const amount = formatRinggit(app.salary);
    if (withSalary) {
      const label = withAmount ? `${app.t.imgSalary} · ${app.t.imgAmount(amount)}` : app.t.imgSalary;
      rows.push({ big: app.t.top(app.salaryTop), label });
    } else if (withAmount) {
      rows.push({ big: amount, label: app.t.imgSalaryOnly });
    }
    if (withAge && app.ageGroup) rows.push({ big: app.t.top(app.ageTop), label: app.t.imgSalaryAge(app.ageGroup.label) });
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
    if (withOverall || withSalary || withAge) sources.push(wages.tag);
    if (withHeight) sources.push(height.tag);
    return {
      tagline: app.t.tagline,
      verdict: withOverall ? app.t.verdict[app.verdict] : null, // the word only: a count makes the BMI check easier to work out
      rows,
      footer: app.t.imgFooter(sources),
      url: site,
    };
  });

  // An old "Link copied" shouldn't greet the next visit.
  $effect(() => {
    if (app.shareOpen) status = '';
  });

  // Redraw the preview whenever the choices, language or numbers change.
  $effect(() => {
    if (!app.shareOpen || !app.formValid || !canvas) return;
    const c = card;
    const target = canvas;
    fontsReady ??= loadImageFonts();
    fontsReady.then(() => drawShareCard(target, c));
  });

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

<Modal bind:open={app.shareOpen} title={app.t.shareTitle} width={720}>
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
</Modal>

<style>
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
  @media (max-width: 760px) {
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
