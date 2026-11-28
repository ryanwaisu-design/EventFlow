import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { toSeatingGuests } from '../seating/adapters/guestAdapter';
import { createEmptyPlan, normalizePlan } from '../seating/adapters/planAdapter';
import { useSeatingWorkspaceStore } from '../seating/store/seatingWorkspaceStore';
import EmptyState from '../components/ui/EmptyState';
import { FormField, EventSelect } from '../components/ui/FormFields';
import SeatingSetup from './SeatingSetup';
import SeatingDashboard from './SeatingDashboard';

export default function Seating() {
  const {
    events,
    guests,
    attendance,
    selectedEventId,
    setSelectedEventId,
    syncSeatingParticipants,
    upsertSeatingPlan,
    navigate,
  } = useApp();

  const hydrate = useSeatingWorkspaceStore((s) => s.hydrate);
  const workspacePlan = useSeatingWorkspaceStore((s) => s.plan);
  const [view, setView] = useState('setup');

  const eventId = useMemo(() => {
    const preferred = selectedEventId || events[0]?.id || '';
    if (preferred && events.some((e) => e.id === preferred)) return preferred;
    return events[0]?.id || '';
  }, [selectedEventId, events]);
  const event = events.find((e) => e.id === eventId);

  // 出席名單指紋：邀請頁標記出席後再進排位，必須重新同步
  const attendingSig = useMemo(() => {
    return (attendance || [])
      .filter((a) => a.eventId === eventId && ['attending', 'checked_in'].includes(a.status))
      .map((a) => a.guestId)
      .sort()
      .join(',');
  }, [attendance, eventId]);

  useEffect(() => {
    if (!eventId || !event) return;
    // 每次進入／出席名單變更時，都把確認出席嘉賓同步進當前子活動
    // （舊邏輯只在「尚無 participant」時同步，導致新出席者進不了排位）
    // 若 workspace 已有同一活動方案，以其為底，保留設定頁已填的佔位
    const workspace = useSeatingWorkspaceStore.getState().plan;
    const synced = syncSeatingParticipants(
      eventId,
      workspace?.eventId === eventId ? workspace : undefined,
    );
    const plan = normalizePlan(synced, event) || createEmptyPlan(eventId, event);
    const attendanceByGuestId = Object.fromEntries(
      (attendance || [])
        .filter((a) => a.eventId === eventId)
        .map((a) => [a.guestId, a]),
    );
    const seatingGuests = toSeatingGuests(guests, plan.participantGuestIds, attendanceByGuestId);
    hydrate(plan, seatingGuests);
    setView(plan.step === 'dashboard' ? 'dashboard' : 'setup');
  }, [eventId, attendingSig]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!workspacePlan || workspacePlan.eventId !== eventId) return;
    const t = setTimeout(() => {
      upsertSeatingPlan(workspacePlan);
    }, 500);
    return () => clearTimeout(t);
  }, [workspacePlan, eventId, upsertSeatingPlan]);

  if (!events.length) {
    return (
      <div className="page-container">
        <EmptyState icon="⊞" title="尚無活動" description="請先建立活動，再進行排位" />
      </div>
    );
  }

  if (!event || !workspacePlan || workspacePlan.eventId !== eventId) {
    return (
      <div className="page-container">
        <EmptyState icon="⊞" title="載入中…" description="正在準備排位方案" />
      </div>
    );
  }

  return (
    <div className={`page-container seating-module${view === 'dashboard' ? ' seating-dashboard-view' : ''}`}>
      <div className="page-header">
        <div>
          <h1 className="page-title">活動排位</h1>
          <p className="page-subtitle">配置會場布局，安排嘉賓座位</p>
        </div>
      </div>

      <div className="mb-6 max-w-md">
        <FormField label="選擇活動">
          <EventSelect events={events} value={eventId} onChange={setSelectedEventId} />
        </FormField>
      </div>

      {view === 'dashboard' ? (
        <SeatingDashboard
          event={event}
          onBackToSetup={() => setView('setup')}
        />
      ) : (
        <SeatingSetup
          event={event}
          plan={workspacePlan}
          guests={guests}
          onEnterDashboard={() => setView('dashboard')}
        />
      )}

      <div className="mt-8 pt-4 border-t border-border text-center">
        <button type="button" className="btn-secondary text-sm" onClick={() => navigate('invitations', eventId)}>
          ← 返回邀請與出席
        </button>
      </div>
    </div>
  );
}
