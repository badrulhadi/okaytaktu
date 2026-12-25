<script lang="ts">
  import type { Snippet } from 'svelte';
  import { app } from '../lib/state.svelte';
  import Modal from './Modal.svelte';

  // A popup that is a numbered list of points with a closing line.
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
</script>

<Modal bind:open {title} {icon}>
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
  <button type="button" class="ok" onclick={() => (open = false)}>{app.t.close}</button>
</Modal>

<style>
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
  @media (max-width: 760px) {
    .ok {
      align-self: stretch;
    }
  }
</style>
