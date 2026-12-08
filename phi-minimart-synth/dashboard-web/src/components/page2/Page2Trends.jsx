import React from 'react';
import ChartHourHeatmap from './ChartHourHeatmap';
import ChartCalendarCycle from './ChartCalendarCycle';
import ChartHolidayCurves from './ChartHolidayCurves';
import ChartSeasonality from './ChartSeasonality';

export default function Page2Trends({ filter }) {
  return (
    <div className="section-gap">
      <div className="grid">
        <ChartHourHeatmap filter={filter} />
        <ChartCalendarCycle filter={filter} />
        <ChartHolidayCurves />
        <ChartSeasonality />
      </div>
    </div>
  );
}
