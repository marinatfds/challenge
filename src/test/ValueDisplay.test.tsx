import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ValueDisplay } from '../components/ValueDisplay';

describe('ValueDisplay', () => {
  it('renders label and value with unit', () => {
    render(<ValueDisplay label="Pressure" value={5.25} unit="bar" />);
    expect(screen.getByText('Pressure')).toBeInTheDocument();
    expect(screen.getByText(/5\.25 bar/)).toBeInTheDocument();
  });

  it('formats value to 2 decimal places', () => {
    render(<ValueDisplay label="Temperature" value={123.456} unit="°C" />);
    expect(screen.getByText(/123\.46 °C/)).toBeInTheDocument();
  });

  it('applies value-display class', () => {
    const { container } = render(<ValueDisplay label="Test" value={0} unit="-" />);
    expect(container.querySelector('.value-display')).toBeInTheDocument();
  });
});
