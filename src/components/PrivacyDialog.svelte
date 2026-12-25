<script lang="ts">
  import { app } from '../lib/state.svelte';
  import Popup from './Popup.svelte';
</script>

<Popup bind:open={app.privacyOpen} title={app.t.privacyTitle} points={app.t.privacyPoints} note={app.t.privacyCheck}>
  {#snippet icon()}
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  {/snippet}
</Popup>
