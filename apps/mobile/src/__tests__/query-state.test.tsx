import { fireEvent, render, screen } from '@testing-library/react-native';

import { ErrorState } from '@/components/ui/QueryState';
import { combineQueries } from '@/lib/query-state';

const query = (overrides: Partial<{ isLoading: boolean; isError: boolean }> = {}) => ({
  isLoading: false,
  isError: false,
  refetch: jest.fn(),
  ...overrides,
});

describe('combineQueries', () => {
  it('is loading while any query loads, and errors when any query fails', () => {
    expect(combineQueries(query(), query({ isLoading: true }))).toMatchObject({ loading: true, error: false });
    expect(combineQueries(query(), query({ isError: true }))).toMatchObject({ loading: false, error: true });
    expect(combineQueries(query(), query())).toMatchObject({ loading: false, error: false });
  });

  it('retries only the failed queries', () => {
    const ok = query();
    const failed = query({ isError: true });
    combineQueries(ok, failed).retry();
    expect(failed.refetch).toHaveBeenCalledTimes(1);
    expect(ok.refetch).not.toHaveBeenCalled();
  });
});

describe('ErrorState', () => {
  it('explains the problem and offers Try again', async () => {
    const onRetry = jest.fn();
    await render(<ErrorState title="Couldn't load helmets" onRetry={onRetry} />);
    expect(screen.getByText("Couldn't load helmets")).toBeTruthy();
    expect(screen.getByText('Check your internet connection and try again.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
