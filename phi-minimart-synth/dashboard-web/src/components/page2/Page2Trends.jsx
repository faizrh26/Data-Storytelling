import React from 'react';
import ChartHourHeatmap from './ChartHourHeatmap';
import ChartCalendarCycle from './ChartCalendarCycle';
import ChartHolidayCurves from './ChartHolidayCurves';
import ChartSeasonality from './ChartSeasonality';
import CtaStrip2 from './CtaStrip2';

export default function Page2Trends({ filter }) {
  return (
    <>
      <div className="grid">
        <ChartHourHeatmap filter={filter} />
        <ChartCalendarCycle filter={filter} />
        <ChartHolidayCurves />
        <ChartSeasonality />
      </div>
      <CtaStrip2 />
    </>
  );
}
