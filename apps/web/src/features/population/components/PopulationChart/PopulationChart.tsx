import type { ComponentPropsWithoutRef, ReactElement } from 'react';
import type { ChartProps } from '@/components/Chart';
import type { PrefCode } from '@/models/prefCode';
import type { StatLabel } from '@/models/statLabel';
import { css, cx } from 'styled-system/css';
import { Chart, getUniqueLineColor } from '@/components/Chart';
import { fetchPrefectures } from '@/infra/resas/fetchPrefectures';
import { extractDataPointsByStatLabel } from '@/libs/extractDataPointsByStatLabel';
import { getPopulationCompositionAll } from '@/libs/getPopulationCompositionAll';

export type PopulationChartProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  statLabel: StatLabel;
  prefCodes: PrefCode[];
};

export async function PopulationChart({
  statLabel,
  prefCodes,
  className,
  ...props
}: PopulationChartProps): Promise<ReactElement> {
  try {
    const [prefLocaleJa, record] = await Promise.all([
      fetchPrefectures().then(data => data.prefLocaleJa),
      getPopulationCompositionAll(prefCodes),
    ]);
    const dataPoints = extractDataPointsByStatLabel(record, statLabel);
    const chartProps: ChartProps<'year', string> = {
      data: dataPoints,
      dataKey: 'year',
      unitX: '年',
      unitY: '', // モバイル表示向けに非表示
      formatNumbers: true, // ~~万, ~~億 などにフォーマット
      series: prefCodes.map(prefCode => ({
        name: prefCode,
        label: prefLocaleJa[prefCode],
        color: getUniqueLineColor(prefCode),
      })),
    };
    return (
      <div
        className={cx(
          css({
            w: 'full',
            h: '400px',
          }),
          className,
        )}
        {...props}
      >
        <Chart {...chartProps} />
      </div>
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes('RESAS_API_KEY is not configured')) {
      return (
        <div className={css({
          w: 'full',
          h: '400px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bg: 'amber.1',
          border: '1px solid',
          borderColor: 'amber.6',
          rounded: 'lg',
        })}>
          <div className={css({ textAlign: 'center' })}>
            <p className={css({ color: 'amber.11', fontWeight: 'medium' })}>
              RESAS APIキーが設定されていません。
            </p>
            <p className={css({ color: 'amber.10', fontSize: 'sm', mt: '2' })}>
              <code className={css({ bg: 'amber.3', px: '1', rounded: 'sm' })}>apps/web/.env.local</code> ファイルに
              <code className={css({ bg: 'amber.3', px: '1', rounded: 'sm' })}>RESAS_API_KEY=your_api_key</code> を追加してください。
            </p>
          </div>
        </div>
      );
    }
    throw error;
  }
}

// /**
//  * ルートが再生成されるまでの時間を秒単位で指定します。
//  * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config#revalidate
//  */
// export const revalidate = 3600 * 24; // 24時間
