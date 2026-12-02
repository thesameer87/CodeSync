import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GeminiAdapter } from '../../src/adapters/ai/GeminiAdapter';
import * as fetchModule from '../../src/core/utils/fetchWithTimeout';

vi.mock('../../src/core/utils/fetchWithTimeout', () => ({
  fetchWithTimeout: vi.fn()
}));

const mockFetch = vi.mocked(fetchModule.fetchWithTimeout);

describe('GeminiAdapter', () => {
  let adapter: GeminiAdapter;

  beforeEach(() => {
    adapter = new GeminiAdapter('fake-api-key');
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  const createSuccessResponse = () => ({
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: 'fake-response' }] } }]
    })
  });

  const createErrorResponse = (status: number, headers = new Map()) => ({
    ok: false,
    status,
    statusText: 'Mock Error',
    headers: { get: (key: string) => headers.get(key) || null },
    json: async () => ({})
  });

  it('1. 200 success -> exactly 1 request', async () => {
    mockFetch.mockResolvedValueOnce(createSuccessResponse() as any);
    const result = await adapter.generateExplanation('test prompt');
    expect(result).toBe('fake-response');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('2. 429 -> retry once -> success', async () => {
    mockFetch
      .mockResolvedValueOnce(createErrorResponse(429) as any)
      .mockResolvedValueOnce(createSuccessResponse() as any);

    const promise = adapter.generateExplanation('test prompt');
    
    // Fast-forward timers for the exponential backoff delay
    await vi.runAllTimersAsync();
    
    const result = await promise;
    expect(result).toBe('fake-response');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('3. 429 -> retry once -> failure -> throws', async () => {
    mockFetch
      .mockResolvedValueOnce(createErrorResponse(429) as any)
      .mockResolvedValueOnce(createErrorResponse(429) as any);

    const promise = adapter.generateExplanation('test prompt');
    
    // Catch it early to avoid unhandled rejection warnings
    const expectPromise = expect(promise).rejects.toThrow('Gemini API request failed: HTTP 429');
    
    await vi.runAllTimersAsync();
    await expectPromise;
    
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('4. 404 -> exactly 1 request, no retry', async () => {
    mockFetch.mockResolvedValueOnce(createErrorResponse(404) as any);
    await expect(adapter.generateExplanation('test prompt')).rejects.toThrow('Gemini API request failed: HTTP 404');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('5. 403 -> exactly 1 request, no retry', async () => {
    mockFetch.mockResolvedValueOnce(createErrorResponse(403) as any);
    await expect(adapter.generateExplanation('test prompt')).rejects.toThrow('Gemini API request failed: HTTP 403');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('6. 500 -> retry once', async () => {
    mockFetch
      .mockResolvedValueOnce(createErrorResponse(500) as any)
      .mockResolvedValueOnce(createSuccessResponse() as any);

    const promise = adapter.generateExplanation('test prompt');
    await vi.runAllTimersAsync();
    
    const result = await promise;
    expect(result).toBe('fake-response');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('7. timeout -> retry once', async () => {
    mockFetch
      .mockRejectedValueOnce(new Error('Request timeout'))
      .mockResolvedValueOnce(createSuccessResponse() as any);

    const promise = adapter.generateExplanation('test prompt');
    await vi.runAllTimersAsync();
    
    const result = await promise;
    expect(result).toBe('fake-response');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('8. total Gemini requests never exceed 3 per manual sync', async () => {
    mockFetch.mockResolvedValue(createSuccessResponse() as any);
    
    // First call (1 request)
    await adapter.generateExplanation('prompt 1');
    // Second call (1 request)
    await adapter.generateExplanation('prompt 2');
    // Third call (1 request)
    await adapter.generateExplanation('prompt 3');

    // Fourth call should throw before fetching!
    await expect(adapter.generateExplanation('prompt 4')).rejects.toThrow('Gemini API request failed: Maximum request budget exceeded');
    
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });
});
