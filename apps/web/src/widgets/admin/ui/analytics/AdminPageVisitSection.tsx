'use client';

import { useState } from 'react';
import { useDailyVisits, useTopPaths, useVisitHistory } from '@/entities/analytics';
import { VisitWindowSelector, type VisitWindow } from './VisitWindowSelector';
import { DailyVisitsChart } from './DailyVisitsChart';
import { TopPathsList } from './TopPathsList';
import { VisitHistoryList } from './VisitHistoryList';

export function AdminPageVisitSection() {
  const [window, setWindow] = useState<VisitWindow>(7);
  const [loggedInOnly, setLoggedInOnly] = useState(true);
  const { data: daily = [], isError: dailyError, isLoading: dailyLoading } = useDailyVisits(window);
  const {
    data: topPaths = [],
    isError: pathsError,
    isLoading: pathsLoading,
  } = useTopPaths(window, 15);
  const {
    data: history = [],
    isError: historyError,
    isLoading: historyLoading,
  } = useVisitHistory({ loggedInOnly, limit: 80 });

  const totalVisits = daily.reduce((sum, d) => sum + d.visits, 0);

  return (
    <div className="space-y-4">
      {/* 기간 선택 */}
      <VisitWindowSelector
        window={window}
        onSelect={setWindow}
        totalVisits={dailyError || dailyLoading ? undefined : totalVisits}
      />

      {/* 일별 방문 추이 */}
      {dailyError ? (
        <p role="alert">일별 방문 수를 불러오지 못했어요.</p>
      ) : (
        <DailyVisitsChart daily={daily} isLoading={dailyLoading} />
      )}

      {/* 인기 페이지 */}
      {pathsError ? (
        <p role="alert">인기 페이지를 불러오지 못했어요.</p>
      ) : (
        <TopPathsList topPaths={topPaths} isLoading={pathsLoading} />
      )}

      {/* 방문자 히스토리 */}
      {historyError ? (
        <p role="alert">방문 기록을 불러오지 못했어요.</p>
      ) : (
        <VisitHistoryList
          history={history}
          isLoading={historyLoading}
          loggedInOnly={loggedInOnly}
          onToggle={setLoggedInOnly}
        />
      )}
    </div>
  );
}
