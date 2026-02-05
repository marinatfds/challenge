import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AlertItem } from '../components/AlertItem';
import type { Alert } from '../types';

const mockAlert: Alert = {
  id: 'alert-1',
  equipmentId: '001ABC',
  equipmentName: 'Pump-101',
  severity: 'High',
  timestamp: '2025-02-04T10:30:00.000Z',
  message: 'Critical threshold exceeded',
  recommendedAction: 'Stop equipment if safe',
};

describe('AlertItem', () => {
  it('renders alert severity', () => {
    render(<AlertItem alert={mockAlert} />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('renders alert message', () => {
    render(<AlertItem alert={mockAlert} />);
    expect(screen.getByText('Critical threshold exceeded')).toBeInTheDocument();
  });

  it('renders recommended action', () => {
    render(<AlertItem alert={mockAlert} />);
    expect(screen.getByText('Stop equipment if safe')).toBeInTheDocument();
  });

  it('renders equipment name when provided', () => {
    render(<AlertItem alert={mockAlert} />);
    expect(screen.getByText('Pump-101')).toBeInTheDocument();
  });

  it('renders timestamp with time element', () => {
    render(<AlertItem alert={mockAlert} />);
    const timeEl = document.querySelector('time[dateTime="2025-02-04T10:30:00.000Z"]');
    expect(timeEl).toBeInTheDocument();
  });

  it('applies severity class for styling', () => {
    const { container } = render(<AlertItem alert={mockAlert} />);
    const article = container.querySelector('.alert-item.severity-high');
    expect(article).toBeInTheDocument();
  });
});
