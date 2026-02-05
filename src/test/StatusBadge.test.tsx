import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../components/StatusBadge';

describe('StatusBadge', () => {
  it('renders Running status correctly', () => {
    render(<StatusBadge status="Running" />);
    expect(screen.getByText('Running')).toBeInTheDocument();
    expect(screen.getByLabelText('Status: Running')).toBeInTheDocument();
  });

  it('renders Warning status correctly', () => {
    render(<StatusBadge status="Warning" />);
    expect(screen.getByText('Warning')).toBeInTheDocument();
  });

  it('renders Critical status correctly', () => {
    render(<StatusBadge status="Critical" />);
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it('renders Offline status correctly', () => {
    render(<StatusBadge status="Offline" />);
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('applies correct CSS class for status', () => {
    const { container } = render(<StatusBadge status="Critical" />);
    const badge = container.querySelector('.status-badge.status-critical');
    expect(badge).toBeInTheDocument();
  });
});
