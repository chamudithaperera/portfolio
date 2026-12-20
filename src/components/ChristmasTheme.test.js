import { act, fireEvent, render } from '@testing-library/react';
import ChristmasTheme from './ChristmasTheme';

beforeEach(() => jest.useFakeTimers('modern'));
afterEach(() => jest.useRealTimers());

test.each([2026, 2027])('switches at both local midnight boundaries in %i', year => {
  jest.setSystemTime(new Date(year, 10, 30, 23, 59, 59));
  const { container } = render(<ChristmasTheme />);
  expect(container).toBeEmptyDOMElement();

  act(() => jest.advanceTimersByTime(1000));
  expect(container.querySelector('.christmas-lights')).toBeInTheDocument();
  expect(container.querySelector('.christmas-flake')).toBeInTheDocument();
  expect(container.querySelector('.christmas-items > span')).toBeInTheDocument();

  act(() => jest.advanceTimersByTime(new Date(year + 1, 0, 1) - Date.now() - 1));
  expect(container).not.toBeEmptyDOMElement();
  act(() => jest.advanceTimersByTime(1));
  expect(container).toBeEmptyDOMElement();
});

test('refreshes when a suspended tab resumes', () => {
  jest.setSystemTime(new Date(2026, 11, 20));
  const { container } = render(<ChristmasTheme />);
  expect(container).not.toBeEmptyDOMElement();
  jest.setSystemTime(new Date(2027, 0, 2));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  expect(container).toBeEmptyDOMElement();
});

test('movement and clicks create temporary particles without blocking the page', () => {
  jest.setSystemTime(new Date(2026, 11, 5));
  const clicked = jest.fn();
  const { container, getByRole } = render(<><ChristmasTheme /><button onClick={clicked}>Go</button></>);
  const layer = container.querySelector('.winter-sparkles');
  fireEvent(window, new MouseEvent('pointermove', { clientX: 50, clientY: 100 }));
  expect(layer.firstChild).toHaveStyle({ left: '50px', top: '100px' });
  fireEvent.animationEnd(layer.firstChild);
  expect(layer).toBeEmptyDOMElement();
  fireEvent.click(getByRole('button'), { detail: 1 });
  expect(clicked).toHaveBeenCalledTimes(1);
  expect(layer.querySelectorAll('.winter-crystal')).toHaveLength(4);
  for (let i = 0; i < 10; i++) fireEvent.click(window, { detail: 1 });
  expect(layer.childElementCount).toBeLessThanOrEqual(40);
});

test('skips pointer effects for reduced motion', () => {
  jest.setSystemTime(new Date(2026, 11, 5));
  const original = window.matchMedia;
  window.matchMedia = () => ({ matches: true });
  try {
    const { container } = render(<ChristmasTheme />);
    fireEvent.pointerMove(window);
    fireEvent.click(window, { detail: 1 });
    expect(container.querySelector('.winter-sparkles')).toBeEmptyDOMElement();
  } finally {
    window.matchMedia = original;
  }
});
