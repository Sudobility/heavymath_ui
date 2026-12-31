import type { CommentData, Market } from '@sudobility/heavymath_indexer_client';

export const DEALER = '0x1234567890abcdef1234567890abcdef12345678';

export function market(overrides: Record<string, unknown> = {}): Market {
  return {
    id: '11155111-7',
    title: '1-1',
    description: 'Arsenal wins vs Chelsea\nPremier League, 3 May 2027',
    status: 'Active',
    dealerAddress: DEALER,
    createdAt: '2026-12-01T10:00:00Z',
    conditionData: null,
    oracleId: null,
    ...overrides,
  } as unknown as Market;
}

export function comment(overrides: Partial<CommentData> = {}): CommentData {
  return {
    id: 1,
    authorAddress: DEALER,
    content: 'Hello **world**',
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    isDeleted: false,
    mentionedAddress: null,
    replies: [],
    ...overrides,
  } as unknown as CommentData;
}
