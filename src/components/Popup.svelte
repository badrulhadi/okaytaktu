<script lang="ts">
  import type { Snippet } from 'svelte';
  import { app } from '../lib/state.svelte';

  interface Props {
    open: boolean;
    title: string;
    /** `href` adds a link after the text; it opens a new tab, so what was typed isn't lost. */
    points: { title: string; body: string; href?: string; link?: string }[];
    /** The closing line, in its own box. */
    note: string;
    icon?: Snippet;
  }
  let { open = $bindable(), title, points, note, icon }: Props = $props();
  const id = $props.id();

  let dialog: HTMLDialogElement;
  let opener: Element | null = null;

  // Open and close the native modal from `open`. The browser handles Esc and
  // keeps focus inside.
  $effect(() => {
    if (open && !dialog.open) {
      opener = document.activeElement;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  function onclose() {
    open = false;
    if (opener instanceof HTMLElement) opener.focus();
  }

  // A click on the backdrop lands on the dialog element itself.
  function onclick(e: MouseEvent) {
    if (e.target === dialog) open = false;
  }
</script>

<dialog bind:this={dialog} aria-labelledby={id} {onclose} {onclick}>
  <div class="sheet">
    <div class="head">
      <h2 {id}>
        {@render icon?.()}
        {title}
      </h2>
      <button type="button" class="close" aria-label={app.t.privacyClose} onclick={() => (open = false)}>✕</button>
    </div>
    <ol>
      {#each points as point (point.title)}
        <li>
          <strong>{point.title}</strong>
          {point.body}
          {#if point.href}<a href={point.href} target="_blank" rel="noreferrer">{point.link}</a>{/if}
        </li>
      {/each}
    </ol>
    <p class="check">{note}</p>
    <button type="button" class="ok" onclick={() => (open = false)}>{app.t.privacyClose}</button>
  </div>
</dialog>

<style>
  dialog {
    width: min(520px, calc(100vw - 32px));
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
    padding: 22px 24px 24px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }
  h2 {
    margin: 0;
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 20px;
    line-height: 1.2;
  }
  h2 :global(svg) {
    flex: none;
    color: var(--orange);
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
  ol {
    margin: 0;
    padding-left: 22px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 15px;
    line-height: 1.45;
    color: var(--ink-2);
  }
  li::marker {
    font-weight: 700;
    color: var(--orange);
  }
  strong {
    color: var(--navy);
  }
  li a {
    color: var(--navy);
    font-weight: 600;
  }
  .check {
    margin: 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff;
    font-size: 14px;
    font-style: italic;
    color: var(--ink-2);
  }
  .ok {
    align-self: flex-end;
    padding: 10px 22px;
    border: 0;
    border-radius: 999px;
    background: var(--navy);
    color: var(--cream);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  /* Phones: a sheet that rises from the bottom. */
  @media (max-width: 760px) {
    dialog {
      width: 100vw;
      max-width: 100vw;
      margin: auto 0 0;
      border-radius: 18px 18px 0 0;
      max-height: 88dvh;
    }
    dialog[open] {
      animation: rise 0.22s ease-out;
    }
    .ok {
      align-self: stretch;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(40px);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation: none;
    }
  }
</style>
