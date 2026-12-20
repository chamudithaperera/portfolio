import { act, fireEvent, render } from '@testing-library/react';
import SeasonalTheme from './SeasonalTheme';

beforeEach(() => jest.useFakeTimers('modern'));
afterEach(() => jest.useRealTimers());

test.each([
  ['avurudu', 2026, 3],
  ['avurudu', 2027, 3],
  ['christmas', 2026, 11],
  ['christmas', 2027, 11],
])('%s switches at both local midnight boundaries in %i', (season, year, month) => {
  jest.setSystemTime(new Date(year, month, 0, 23, 59, 59));
  const { container } = render(<SeasonalTheme />);
  expect(container).toBeEmptyDOMElement();

  act(() => jest.advanceTimersByTime(1000));
  expect(container.querySelector(`.${season}-theme`)).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('.seasonal-garland')).toBeInTheDocument();
  expect(container.querySelector('.seasonal-particle')).toBeInTheDocument();
  expect(container.querySelector('.seasonal-items > span')).toBeInTheDocument();

  act(() => jest.advanceTimersByTime(new Date(year, month + 1, 1) - Date.now() - 1));
  expect(container).not.toBeEmptyDOMElement();
  act(() => jest.advanceTimersByTime(1));
  expect(container).toBeEmptyDOMElement();
});

test('refreshes when a suspended tab resumes', () => {
  jest.setSystemTime(new Date(2026, 11, 20));
  const { container } = render(<SeasonalTheme />);
  expect(container).not.toBeEmptyDOMElement();
  jest.setSystemTime(new Date(2027, 3, 14));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(container.querySelector('.avurudu-theme')).toBeInTheDocument();
  expect(container.querySelector('.christmas-theme')).not.toBeInTheDocument();

  jest.setSystemTime(new Date(2027, 4, 2));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(container).toBeEmptyDOMElement();
});

test.each([3, 11])('movement and clicks work without blocking the page (month index %i)', month => {
  jest.setSystemTime(new Date(2026, month, 5));
  const clicked = jest.fn();
  const { container, getByRole } = render(<><SeasonalTheme /><button onClick={clicked}>Go</button></>);
  const layer = container.querySelector('.seasonal-sparkles');
  fireEvent(window, new MouseEvent('pointermove', { clientX: 50, clientY: 100 }));
  expect(layer.firstChild).toHaveStyle({ left: '50px', top: '100px' });
  fireEvent.animationEnd(layer.firstChild);
  expect(layer).toBeEmptyDOMElement();
  fireEvent.click(getByRole('button'), { detail: 1 });
  expect(clicked).toHaveBeenCalledTimes(1);
  expect(layer.querySelectorAll('.seasonal-accent')).toHaveLength(4);
  for (let i = 0; i < 10; i++) fireEvent.click(window, { detail: 1 });
  expect(layer.childElementCount).toBeLessThanOrEqual(40);
});

test.each([3, 11])('skips pointer effects for reduced motion (month index %i)', month => {
  jest.setSystemTime(new Date(2026, month, 5));
  const original = window.matchMedia;
  window.matchMedia = () => ({ matches: true });
  try {
    const { container } = render(<SeasonalTheme />);
    fireEvent.pointerMove(window);
    fireEvent.click(window, { detail: 1 });
    expect(container.querySelector('.seasonal-sparkles')).toBeEmptyDOMElement();
  } finally {
    window.matchMedia = original;
  }
});
