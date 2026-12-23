<script lang="ts">
  interface Fact {
    label: string;
    value: string;
    note: string;
    tag: string;
  }
  let { title, facts }: { title: string; facts: Fact[] } = $props();
</script>

<article class="card">
  <h2 class="kicker">{title}</h2>
  <dl>
    {#each facts as f (f.label)}
      <div>
        <dt>{f.label}</dt>
        <dd class="value">{f.value}</dd>
        <dd class="explain">{f.note}</dd>
        {#if f.tag}<dd class="tag">{f.tag}</dd>{/if}
      </div>
    {/each}
  </dl>
</article>

<style>
  dl {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
  }
  dl > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  dt {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-2);
  }
  .tag {
    margin-top: 2px;
    font-size: 11px;
    color: var(--ink-3);
  }
  dd {
    margin: 0;
  }
  .value {
    font-weight: 800;
    font-size: 26px;
    line-height: 1.1;
  }
  .explain {
    font-size: 13px;
    color: var(--ink-2);
    line-height: 1.4;
  }
  @media (max-width: 600px) {
    .value {
      font-size: 22px;
    }
  }
  @media (max-width: 900px) {
    dl {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
