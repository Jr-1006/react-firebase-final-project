import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Notespace header', () => {
  render(<App />);
  expect(screen.getByText(/NOTESPACE/i)).toBeInTheDocument();
});
