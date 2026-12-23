<script lang="ts">
  import { app, health } from '../lib/state.svelte';
  import FactGrid from './FactGrid.svelte';

  const pct = (n: number) => `${Math.round(n)}%`;
  const tag = `NHMS ${health.year}`;

  const facts = $derived([
    { label: app.t.factDiabetes, value: pct(health.diabetes.all), note: app.t.factDiabetesNote, tag },
    { label: app.t.factPressure, value: pct(health.highBloodPressure.all), note: app.t.factPressureNote, tag },
    {
      label: app.t.factWeight,
      value: pct(health.overweightOrObese.all),
      // One decimal: 44.5% would otherwise round up.
      note: app.t.factWeightNote(`${health.overweightOrObese.in2011}%`),
      tag,
    },
    { label: app.t.factSleep, value: pct(health.shortSleep.all), note: app.t.factSleepNote, tag },
  ]);
</script>

<FactGrid title={app.t.healthFactsKicker} {facts} />
