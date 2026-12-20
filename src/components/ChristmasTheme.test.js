import { act, render } from '@testing-library/react';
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
