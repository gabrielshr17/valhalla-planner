import { fmtMonthYear } from '../utils';

interface HeaderProps {
  year:          number;
  month:         number;
  sagaCollapsed: boolean;
  onPrev:        () => void;
  onNext:        () => void;
  onToday:       () => void;
  onNewRaid:     () => void;
  onToggleSaga:  () => void;
}

export function Header({
  year, month, sagaCollapsed,
  onPrev, onNext, onToday, onNewRaid, onToggleSaga,
}: HeaderProps) {
  return (
    <header className="header" data-testid="app-header">
      <div className="header-brand">
        <div className="header-title">⚔ Valhalla Planner</div>
        <div className="header-subtitle">Forge your saga · Conquer your days</div>
      </div>

      <nav className="header-nav" aria-label="Month navigation">
        <button
          className="btn btn-icon"
          onClick={onPrev}
          aria-label="Previous month"
          data-testid="prev-month"
        >
          ‹
        </button>
        <div className="month-display" data-testid="month-display">
          {fmtMonthYear(year, month)}
        </div>
        <button
          className="btn btn-icon"
          onClick={onNext}
          aria-label="Next month"
          data-testid="next-month"
        >
          ›
        </button>
      </nav>

      <div className="header-actions">
        <button className="btn btn-ghost" onClick={onToday} data-testid="today-btn">
          ⚓ Midgard
        </button>
        <button className="btn btn-ghost" onClick={onToggleSaga} data-testid="saga-toggle-btn">
          {sagaCollapsed ? '📖' : '📕'} Saga
        </button>
        <button className="btn btn-gold" onClick={onNewRaid} data-testid="new-raid-btn">
          ⚔ New Raid
        </button>
      </div>
    </header>
  );
}
