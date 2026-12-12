'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AI_AGENT_BLOOM_DETAIL_PATH } from '@/widgets/admin-night/lib/adminNight';
import { useAdminNightPage } from '@/widgets/admin-night/model/useAdminNightPage';
import { AdminNightCalendar } from './AdminNightCalendar';
import { AdminNightHeroSection } from './AdminNightHeroSection';
import { AdminNightRequestPanel } from './AdminNightRequestPanel';

interface AdminNightPageProps {
  initialDateKey: string;
}

export function AdminNightPage({ initialDateKey }: AdminNightPageProps) {
  const state = useAdminNightPage(initialDateKey);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 **:focus-visible:outline-2 **:focus-visible:outline-offset-2 **:focus-visible:outline-sky-700 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      <AdminNightHeroSection />
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <AdminNightRequestPanel
          isAuthenticated={state.isAuthenticated}
          activeEditingRequestId={state.editingRequestId}
          requesterName={state.requesterName}
          taskTitle={state.taskTitle}
          message={state.message}
          participationMode={state.participationMode}
          selectedDate={state.selectedDate}
          startMinutes={state.timeRange.startMinutes}
          endMinutes={state.timeRange.endMinutes}
          dateOptions={state.upcomingSlots}
          isSubmitting={state.isSubmitting}
          canSubmit={state.canSubmitRequest}
          statusMessage={state.statusMessage}
          requests={state.myRequests}
          onRequesterNameChange={state.setRequesterName}
          onTaskTitleChange={state.setTaskTitle}
          onMessageChange={state.setMessage}
          onParticipationModeChange={state.setParticipationMode}
          onStartResubmit={state.handleStartResubmit}
          onCancelResubmit={state.handleCancelResubmit}
          onSelectDate={state.handleSelectDate}
          onTimeRangeChange={state.setTimeRange}
          onSubmit={state.handleSubmit}
        />
        <div className="min-w-0 space-y-4 sm:space-y-6">
          <AdminNightCalendar
            slots={state.weekSlots}
            entries={state.calendarEntries}
            loading={state.calendarLoading}
            onRetry={state.retryCalendar}
          />
          <Link
            href={AI_AGENT_BLOOM_DETAIL_PATH}
            className="flex items-center justify-between gap-3 rounded-3xl bg-surface-900 p-5 text-white transition-colors hover:bg-surface-800 sm:p-6"
          >
            <div>
              <h2 className="text-lg font-semibold">AI Agent Bloom</h2>
              <p className="mt-1 break-keep text-sm leading-6 text-surface-200">
                LangGraph로 AI Agent를 만드는 오프라인 실습
              </p>
            </div>
            <ArrowUpRight size={20} aria-hidden="true" className="shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
