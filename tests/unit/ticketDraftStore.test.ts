import { beforeEach, describe, expect, it } from 'vitest';
import { useTicketDraftStore } from '../../src/stores/ticketDraftStore';

describe('ticketDraftStore', () => {
  beforeEach(() => {
    useTicketDraftStore.getState().reset();
  });

  it('starts on the work-type step with empty fields', () => {
    const state = useTicketDraftStore.getState();
    expect(state.step).toBe('work-type');
    expect(state.workTypeId).toBeNull();
    expect(state.title).toBe('');
  });

  it('advances through steps and carries form values', () => {
    const { setWorkType, setTitle, setReviewText, goTo } = useTicketDraftStore.getState();
    setWorkType('movie', '영화');
    setTitle('테스트 작품');
    setReviewText('충분히 긴 감상문 텍스트입니다.');
    goTo('review');

    const state = useTicketDraftStore.getState();
    expect(state.step).toBe('review');
    expect(state.workTypeId).toBe('movie');
    expect(state.title).toBe('테스트 작품');
    expect(state.reviewText).toBe('충분히 긴 감상문 텍스트입니다.');
  });

  it('reset() clears everything back to the initial step', () => {
    const { setWorkType, setTitle, goTo, reset } = useTicketDraftStore.getState();
    setWorkType('drama', '드라마');
    setTitle('제목');
    goTo('preview');

    reset();

    const state = useTicketDraftStore.getState();
    expect(state.step).toBe('work-type');
    expect(state.workTypeId).toBeNull();
    expect(state.title).toBe('');
  });
});
