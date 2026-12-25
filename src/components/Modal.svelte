<script lang="ts">
  import type { Snippet } from 'svelte';
  import { app } from '../lib/state.svelte';

  // The frame every popup shares: title, close button, backdrop, focus and the
  // phone layout. The browser handles Esc and keeps focus inside.
  interface Props {
    open: boolean;
    title: string;
    icon?: Snippet;
    /** Widest it gets, in px. */
    width?: number;
    children: Snippet;
  }
  let { open = $bindable(), title, icon, width = 520, children }: Props = $props();
  const id = $props.id();

  let dialog: HTMLDialogElement;
  let opener: Element | null = null;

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

<dialog bind:this={dialog} aria-labelledby={id} style:--width="{width}px" {onclose} {onclick}>
  <div class="sheet">
    <div class="head">
      <h2 {id}>
        {@render icon?.()}
        {title}
      </h2>
      <button type="button" class="close" aria-label={app.t.close} onclick={() => (open = false)}>✕</button>
    </div>
    {@render children()}
  </div>
</dialog>

<style>
  dialog {
    width: min(var(--width), calc(100vw - 32px));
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
  /* Phones: a sheet that rises from the bottom. */
  @media (max-width: 760px) {
    dialog {
      width: 100vw;
      max-width: 100vw;
      margin: auto 0 0;
      border-radius: 18px 18px 0 0;
      max-height: 92dvh;
    }
    dialog[open] {
      animation: rise 0.22s ease-out;
    }
    .sheet {
      padding: 18px 16px;
      gap: 12px;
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
