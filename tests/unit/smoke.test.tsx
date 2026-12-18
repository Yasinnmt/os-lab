import { render, screen } from '@testing-library/react';
import { App } from '@/app/App';

describe('App baseline', () => {
  it('renders OS Lab Dashboard heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
  });
});
