import { useState, useCallback } from 'react';
import type { CommentData } from '@sudobility/heavymath_indexer_client';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  Markdown,
  Pressable,
  Text,
  TextArea,
  cn,
} from '@sudobility/ui/components';
import { Icon, useTexts } from '../host';
import { formatAddress } from '@sudobility/heavymath_lib';

export interface CommentComposerProps {
  onSubmit: (
    content: string,
    parentId?: number,
    mentionedAddress?: string
  ) => Promise<void>;
  isSubmitting?: boolean;
  isAuthenticated: boolean;
  isLocked: boolean;
  replyingTo?: CommentData | null;
  onCancelReply?: () => void;
}

const MAX_LENGTH = 2000;
/**
 * The whole look of the field (`TextArea unstyled`). The browser's textarea
 * is resizable and has a focus ring; React Native's has neither and needs a
 * height of its own.
 */
const FIELD =
  UI_PLATFORM === 'web'
    ? 'w-full p-3 border border-input rounded-lg bg-background text-sm text-foreground placeholder-muted-foreground resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent'
    : 'w-full min-h-[80px] p-3 border border-input rounded-lg bg-background text-sm text-foreground placeholder:text-muted-foreground';
const NOTICE =
  'p-4 text-center text-sm text-muted-foreground bg-muted rounded-lg';

/** Writes a comment or a reply, with a Markdown preview. */
export function CommentComposer({
  onSubmit,
  isSubmitting = false,
  isAuthenticated,
  isLocked,
  replyingTo,
  onCancelReply,
}: CommentComposerProps) {
  const texts = useTexts();
  const [content, setContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!content.trim() || isSubmitting) return;

    await onSubmit(content.trim(), replyingTo?.id, replyingTo?.authorAddress);
    setContent('');
    setShowPreview(false);
    onCancelReply?.();
  }, [content, isSubmitting, onSubmit, replyingTo, onCancelReply]);

  if (isLocked) {
    return (
      <Text align='center' className={NOTICE}>
        {texts.discussion.closed}
      </Text>
    );
  }

  if (!isAuthenticated) {
    return (
      <Text align='center' className={NOTICE}>
        {texts.discussion.signInToComment}
      </Text>
    );
  }

  const tab = (preview: boolean, label: string) => (
    <Pressable
      role='tab'
      onClick={() => setShowPreview(preview)}
      className={cn(
        'px-3 py-1.5 border-b-2 -mb-px',
        showPreview === preview ? 'border-primary' : 'border-transparent'
      )}
    >
      <Text
        as='span'
        className={cn(
          'text-sm font-medium',
          showPreview === preview
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <Box className='space-y-2'>
      {/* Reply indicator */}
      {replyingTo ? (
        <Box className='flex flex-row items-center gap-2'>
          <Text as='span' className='text-sm text-muted-foreground'>
            {texts.discussion.replyingTo}{' '}
            <Text as='span' className='text-sm font-medium text-primary'>
              {formatAddress(replyingTo.authorAddress)}
            </Text>
          </Text>
          <Pressable onClick={onCancelReply}>
            <Icon
              name='close'
              className='text-sm text-muted-foreground hover:text-foreground'
            />
          </Pressable>
        </Box>
      ) : null}

      {/* Tabs: Write / Preview */}
      <Box className='flex flex-row border-b border-border'>
        {tab(false, texts.discussion.write)}
        {tab(true, texts.discussion.preview)}
      </Box>

      {/* Input / Preview */}
      {showPreview ? (
        <Box className='min-h-[80px] p-3 border border-border rounded-lg bg-card'>
          {content.trim() ? (
            <Markdown variant='preview'>{content}</Markdown>
          ) : (
            <Text as='span' className='text-muted-foreground text-sm'>
              {texts.discussion.nothingToPreview}
            </Text>
          )}
        </Box>
      ) : (
        <TextArea
          unstyled
          value={content}
          onChange={setContent}
          // Cmd/Ctrl+Enter on a keyboard (React Native's text input does
          // not report the modifiers: there the button submits).
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              void handleSubmit();
            }
          }}
          placeholder={texts.discussion.postComment}
          rows={3}
          maxLength={MAX_LENGTH}
          className={FIELD}
        />
      )}

      {/* Footer: char count + submit */}
      <Box className='flex flex-row items-center justify-between'>
        <Text as='span' className='text-xs text-muted-foreground'>
          {content.length}/{MAX_LENGTH}
        </Text>
        <Pressable
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
          className='px-4 py-1.5 bg-primary hover:bg-primary/90 rounded-lg transition-colors'
        >
          <Text
            as='span'
            className='text-sm font-medium text-primary-foreground'
          >
            {isSubmitting
              ? texts.common.pendingEllipsis
              : replyingTo
                ? texts.discussion.reply
                : texts.discussion.postComment}
          </Text>
        </Pressable>
      </Box>
    </Box>
  );
}
