<script lang="ts">
  import { height, minimumWage, sources, type SourceId } from '../data';
  import { monthYear } from '../lib/format';
  import { app } from '../lib/state.svelte';
  import Popup from './Popup.svelte';

  // Names, years and links come from the data files. Only the extra remarks are page text.
  const points = $derived.by(() => {
    const { t, lang } = app;
    const { next } = minimumWage;
    const remarks: Partial<Record<SourceId, string>> = {
      wages: t.salaryScope,
      minimumWage: next?.announcedIn ? t.sourceWageRise(monthYear(next.from, lang), next.announcedIn[lang]) : '',
      height: t.sourceHeightSpread(height.bySex.male.sd, height.bySex.female.sd),
    };
    return (Object.keys(sources) as SourceId[]).map((id) => {
      const s = sources[id];
      const body = [`${s.name[lang]}.`, remarks[id], s.verified ? '' : t.provisional].filter(Boolean).join(' ');
      return { title: t.sourceTitles[id], body, href: s.url, link: s.link };
    });
  });
</script>

<Popup bind:open={app.sourcesOpen} title={app.t.sourcesTitle} {points} note={app.t.sourcesNote} />
