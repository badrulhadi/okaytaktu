<script lang="ts">
  import { app, basicSavings, body, groups, health, minimumWage, poverty, wages } from '../lib/state.svelte';
  import Popup from './Popup.svelte';

  // Figures not yet matched with the published report say so.
  const check = (point: { title: string; body: string }, verified: boolean) =>
    verified ? point : { ...point, body: `${point.body} ${app.t.provisional}` };

  const points = $derived.by(() => {
    const s = app.t.sourceList;
    return [
      { ...check(s.pay(wages.year), wages.verified), href: wages.sourceUrl, link: 'open.dosm.gov.my' },
      { ...check(s.groups(groups.year), groups.verified), href: groups.sourceUrl, link: 'storage.dosm.gov.my' },
      { ...s.poverty(poverty.year), href: poverty.sourceUrl, link: 'dosm.gov.my' },
      { ...s.minWage, href: minimumWage.sourceUrl, link: 'P.U.(A) 376/2024' },
      { ...s.epf(basicSavings.year), href: basicSavings.sourceUrl, link: 'kwsp.gov.my' },
      { ...s.height(body.height.year), href: body.height.sourceUrl, link: 'iku.nih.gov.my' },
      { ...s.bmi(body.bmi.year), href: body.bmi.sourceUrl, link: 'ncdrisc.org' },
      { ...s.health(health.year), href: health.sourceUrl, link: 'iku.nih.gov.my' },
    ];
  });
</script>

<Popup bind:open={app.sourcesOpen} title={app.t.sourcesTitle} {points} note={app.t.sourcesNote} />
