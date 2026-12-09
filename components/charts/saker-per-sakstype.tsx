'use client';

import { useMemo } from 'react';
import { COMMON_PIE_CHART_PROPS, COMMON_PIE_CHART_SERIES_PROPS } from '@/components/charts/common/common-chart-props';
import { NoData } from '@/components/no-data/no-data';
import { useAppTheme } from '@/lib/app-theme';
import { EChart } from '@/lib/echarts/echarts';
import { getSakstypePieChartColor } from '@/lib/echarts/get-colors';
import type { BaseBehandling, IKodeverkSimpleValue, Sakstype } from '@/lib/types';

interface Props {
  title: string;
  description: string;
  behandlinger: BaseBehandling[];
  sakstyper: IKodeverkSimpleValue<Sakstype>[];
}

export const SakerPerSakstype = ({ title, description, behandlinger, sakstyper }: Props) => {
  const theme = useAppTheme();

  const data = useMemo(() => {
    const counts = new Map<Sakstype, number>(sakstyper.map(({ id }) => [id, 0]));

    for (const { typeId } of behandlinger) {
      counts.set(typeId, (counts.get(typeId) ?? 0) + 1);
    }

    return Array.from(counts)
      .filter(([, value]) => value > 0)
      .map(([id, value]) => ({
        value,
        name: sakstyper.find((s) => s.id === id)?.navn ?? id,
        itemStyle: { color: getSakstypePieChartColor(id, theme) },
      }));
  }, [behandlinger, sakstyper, theme]);

  if (behandlinger.length === 0) {
    return <NoData title={title} />;
  }

  return (
    <EChart
      title={title}
      description={description}
      option={{
        ...COMMON_PIE_CHART_PROPS,
        series: [
          {
            ...COMMON_PIE_CHART_SERIES_PROPS,
            data,
            label: {
              formatter: ({ name, value }: { name: string; value: number }) => `${name}: ${value}`,
            },
          },
        ],
      }}
    />
  );
};
