import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { CommentComposer } from '../src/discussion/CommentComposer';
import { CommentItem } from '../src/discussion/CommentItem';
import { CommentThread } from '../src/discussion/CommentThread';
import { DiscussionSection, type DiscussionSectionProps } from '../src';
import { DEALER, comment } from './fixtures';
import { renderWithHost } from './render';

describe('CommentItem', () => {
  it('shows author, age and the Markdown body', () => {
    renderWithHost(<CommentItem comment={comment()} />);
    expect(screen.getByText('0x1234...5678')).toBeInTheDocument();
    expect(screen.getByText('5m ago')).toBeInTheDocument();
    expect(screen.getByText('world').tagName).toBe('STRONG');
  });

  it('draws a comment as tight prose and never runs its raw HTML', () => {
    const { container } = renderWithHost(
      <CommentItem
        comment={comment({
          content: [
            '# Title',
            '',
            'A [link](https://x.test), [bad](javascript:alert(1)).',
            '',
            '- one',
            '- two',
            '',
            '<script>alert(1)</script>',
            '',
            '<img src=x onerror=alert(1)>',
          ].join('\n'),
        })}
      />
    );
    const prose = container.querySelector('.prose') as HTMLElement;
    expect(prose).toHaveClass('prose-sm', '[&>p]:my-1');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Title'
    );
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute(
      'href',
      'https://x.test'
    );
    expect(screen.getByText('bad')).not.toHaveAttribute('href');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    // User content: raw HTML is text, not elements.
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument();
  });

  it('lets the author or an admin delete, nobody else', () => {
    const onDelete = vi.fn();
    const { rerender } = renderWithHost(
      <CommentItem
        comment={comment()}
        currentAddress={DEALER.toUpperCase().replace('0X', '0x')}
        onDelete={onDelete}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(1);

    rerender(
      <CommentItem
        comment={comment()}
        currentAddress='0xabc'
        onDelete={onDelete}
      />
    );
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();

    rerender(<CommentItem comment={comment()} isAdmin onDelete={onDelete} />);
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('replies when replying is allowed', () => {
    const onReply = vi.fn();
    const c = comment();
    renderWithHost(<CommentItem comment={c} onReply={onReply} />);
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(onReply).toHaveBeenCalledWith(c);
  });

  it('shows a deleted comment as deleted, without actions', () => {
    renderWithHost(
      <CommentItem comment={comment({ isDeleted: true })} onReply={() => {}} />
    );
    expect(screen.getByText('[deleted]')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('does not render raw HTML of a comment', () => {
    const { container } = renderWithHost(
      <CommentItem
        comment={comment({ content: '<img src=x onerror=alert(1)> hi' })}
      />
    );
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('CommentThread', () => {
  it('indents replies under the comment', () => {
    renderWithHost(
      <CommentThread
        comment={comment({
          replies: [comment({ id: 2, content: 'a reply' })],
        })}
      />
    );
    const reply = screen.getByText('a reply');
    expect(reply.closest('.ml-8')).not.toBeNull();
    expect(screen.getByText('world').closest('.ml-8')).toBeNull();
  });
});

describe('CommentComposer', () => {
  const props = {
    onSubmit: vi.fn().mockResolvedValue(undefined),
    isAuthenticated: true,
    isLocked: false,
  };

  it('says why nobody can write', () => {
    const { rerender } = renderWithHost(
      <CommentComposer {...props} isLocked />
    );
    expect(screen.getByText('This discussion is closed.')).toBeInTheDocument();
    rerender(<CommentComposer {...props} isAuthenticated={false} />);
    expect(
      screen.getByText('Connect and sign in with your wallet to comment.')
    ).toBeInTheDocument();
  });

  it('posts the trimmed text and clears the field', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderWithHost(<CommentComposer {...props} onSubmit={onSubmit} />);
    const field = screen.getByRole('textbox') as HTMLTextAreaElement;
    const post = screen.getByRole('button', {
      name: 'Write a comment... (Markdown supported)',
    });
    expect(post).toBeDisabled();
    fireEvent.change(field, { target: { value: '  hello  ' } });
    expect(screen.getByText('9/2000')).toBeInTheDocument();
    fireEvent.click(post);
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith('hello', undefined, undefined)
    );
    await waitFor(() => expect(field.value).toBe(''));
  });

  it('submits on Cmd/Ctrl+Enter', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderWithHost(<CommentComposer {...props} onSubmit={onSubmit} />);
    const field = screen.getByRole('textbox');
    fireEvent.change(field, { target: { value: 'quick' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true });
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });

  it('previews the Markdown', () => {
    renderWithHost(<CommentComposer {...props} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));
    expect(screen.getByText('Nothing to preview')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Write' }));
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '# Title' },
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Title');
    // The preview has the comment's prose without its tight paragraphs.
    expect(heading.closest('.prose')).not.toHaveClass('[&>p]:my-1');
  });

  it('draws a plain field with its own look and one counter', () => {
    renderWithHost(<CommentComposer {...props} />);
    const field = screen.getByRole('textbox');
    expect(field.tagName).toBe('TEXTAREA');
    expect(field).toHaveAttribute('rows', '3');
    expect(field).toHaveAttribute('maxlength', '2000');
    expect(field).toHaveClass('p-3', 'text-sm', 'resize-y');
    // `TextArea unstyled`: no wrapper and no counter of its own.
    expect(field.parentElement).toHaveClass('space-y-2');
    expect(screen.getAllByText(/\/\s*2000/)).toHaveLength(1);
  });

  it('replies to a comment and can cancel', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancelReply = vi.fn();
    renderWithHost(
      <CommentComposer
        {...props}
        onSubmit={onSubmit}
        replyingTo={comment({ id: 9 })}
        onCancelReply={onCancelReply}
      />
    );
    expect(screen.getByText(/Replying to/)).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'yes' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith('yes', 9, DEALER)
    );
    await waitFor(() => expect(onCancelReply).toHaveBeenCalled());
  });
});

describe('DiscussionSection', () => {
  // What `useDiscussionSection` of the lib returns.
  const data = (
    overrides: Partial<DiscussionSectionProps> = {}
  ): DiscussionSectionProps => ({
    comments: [comment({ id: 1 }), comment({ id: 2, content: 'Second' })],
    isLoading: false,
    hasMore: false,
    onLoadMore: vi.fn(),
    currentAddress: DEALER,
    isAuthenticated: true,
    isLocked: false,
    onSubmit: vi.fn().mockResolvedValue(undefined),
    isSubmitting: false,
    isSubmitError: false,
    submitErrorMessage: undefined,
    onDelete: vi.fn().mockResolvedValue(undefined),
    deletingCommentId: null,
    ...overrides,
  });

  it('shows loading, then the empty state, then the comments', () => {
    const { rerender } = renderWithHost(
      <DiscussionSection {...data({ isLoading: true, comments: [] })} />
    );
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    rerender(<DiscussionSection {...data({ comments: [] })} />);
    expect(screen.getByText(/No comments yet/)).toBeInTheDocument();
    rerender(<DiscussionSection {...data()} />);
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('loads more only when there is more', () => {
    const props = data({ hasMore: true });
    const { rerender } = renderWithHost(<DiscussionSection {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Load more comments' }));
    expect(props.onLoadMore).toHaveBeenCalledTimes(1);
    rerender(<DiscussionSection {...data()} />);
    expect(
      screen.queryByRole('button', { name: 'Load more comments' })
    ).toBeNull();
  });

  it('posts a comment, and a reply to the comment picked', async () => {
    const props = data();
    renderWithHost(<DiscussionSection {...props} />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Hello' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Write a comment/ }));
    await waitFor(() =>
      expect(props.onSubmit).toHaveBeenCalledWith('Hello', undefined, undefined)
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Reply' })[1]);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Agreed' },
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Reply' }).pop()!);
    await waitFor(() =>
      expect(props.onSubmit).toHaveBeenLastCalledWith('Agreed', 2, DEALER)
    );
  });

  it('deletes through the host and offers no reply when locked', () => {
    const props = data({ isLocked: true });
    renderWithHost(<DiscussionSection {...props} />);
    expect(screen.queryByRole('button', { name: 'Reply' })).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(props.onDelete).toHaveBeenCalledWith(1);
  });

  it('shows why posting failed', () => {
    const { rerender } = renderWithHost(
      <DiscussionSection
        {...data({ isSubmitError: true, submitErrorMessage: 'Too many links' })}
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Too many links');
    rerender(<DiscussionSection {...data({ isSubmitError: true })} />);
    expect(screen.getByRole('alert')).not.toBeEmptyDOMElement();
  });
});
