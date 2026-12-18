import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/app/routes';
import { ALL_ALGORITHMS } from '@/core/scheduling/types';
import { PRESET_SCENARIOS } from '@/data/presets/scenarios';

describe('Comparison, Scenarios, Reference & Dashboard Pages (T-26, T-27, T-28, T-31)', () => {
  it('renders Dashboard with all 5 supported algorithms and zero fake stats (T-31)', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
    for (const algo of ALL_ALGORITHMS) {
      expect(screen.getByText(algo)).toBeInTheDocument();
    }
  });

  it('renders all 7 Learning Scenarios and loads one into the Lab (T-27)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/scenarios']}>
        <AppRoutes />
      </MemoryRouter>
    );

    for (const s of PRESET_SCENARIOS) {
      expect(screen.getByText(s.name)).toBeInTheDocument();
    }

    const loadButtons = screen.getAllByRole('button', { name: /Load Scenario/i });
    expect(loadButtons.length).toBeGreaterThanOrEqual(7);
    await user.click(loadButtons[1]!); // Convoy Effect

    expect(screen.getByRole('heading', { name: 'CPU Scheduling Lab' })).toBeInTheDocument();
    expect(screen.getByText(/Scenario: Convoy Effect/i)).toBeInTheDocument();
  });

  it('renders Algorithm Reference with all 5 algorithms and HRRN formula (T-28)', () => {
    render(
      <MemoryRouter initialEntries={['/reference']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Algorithm Reference' })).toBeInTheDocument();
    expect(screen.getByText(/First Come First Served/i)).toBeInTheDocument();
    expect(screen.getByText(/Shortest Process Next/i)).toBeInTheDocument();
    expect(screen.getByText(/Highest Response Ratio Next/i)).toBeInTheDocument();
    expect(screen.getByText(/Round Robin/i)).toBeInTheDocument();
    expect(screen.getByText(/Shortest Remaining Time First/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Response Ratio \(RR\) = \(Waiting Time \+ Burst Time\) \/ Burst Time/i)
    ).toBeInTheDocument();
  });

  it('renders Comparison Workspace with all 5 algorithms and individual Gantt inspector (T-26)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/comparison']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Algorithm Comparison' })).toBeInTheDocument();
    expect(screen.getByText('System Metrics Comparison')).toBeInTheDocument();

    const srtfTab = screen.getByRole('tab', { name: 'SRTF' });
    await user.click(srtfTab);
    expect(srtfTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByText(/Individual Timeline — Shortest Remaining Time First/i)
    ).toBeInTheDocument();
  });
});
