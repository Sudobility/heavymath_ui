import { useState, useCallback } from 'react';
import type { CommentData } from '@sudobility/heavymath_indexer_client';
import type { DiscussionSectionData } from '@sudobility/heavymath_lib';
import { Box, Pressable, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';
import { CommentThread } from './CommentThread';
import { CommentComposer } from './CommentComposer';

/**
 * The comments of one subject and what the reader may do with them: what
 * `useDiscussionSection(client, { subjectType, sport, subjectId })` of
 * `@sudobility/heavymath_lib` returns.
 */
export type DiscussionSectionProps = DiscussionSectionData;

export function DiscussionSection({
  comments,
  isLoading,
  hasMore,
  onLoadMore,
  currentAddress,
  isAuthenticated,
  isLocked,
  onSubmit,
  isSubmitting,
  isSubmitError,
  submitErrorMessage,
  onDelete,
  deletingCommentId,
}: DiscussionSectionProps) {
  const texts = useTexts();
  const [replyingTo, setReplyingTo] = useState<CommentData | null>(null);

  const canPost = isAuthenticated && !isLocked;

  const handleReply = useCallback((comment: CommentData) => {
    setReplyingTo(comment);
  }, []);

  return (
    <Box className='space-y-4'>
      {/* Comment list */}
      {isLoading ? (
        <Text align='center' className='py-8 text-sm text-muted-foreground'>
          {texts.common.loading}
        </Text>
      ) : comments.length === 0 ? (
        <Text align='center' className='py-8 text-sm text-muted-foreground'>
          {texts.discussion.noComments}
        </Text>
      ) : (
        <Box>
          {comments.map(comment => (
            <CommentThread
              key={comment.id}
              comment={comment}
              currentAddress={currentAddress}
              onReply={canPost ? handleReply : undefined}
              onDelete={onDelete}
              deletingCommentId={deletingCommentId}
            />
          ))}

          {/* Load more */}
          {hasMore ? (
            <Pressable
              onClick={onLoadMore}
              className='w-full py-2 items-center'
            >
              <Text
                as='span'
                className='text-sm text-primary hover:text-primary/80'
              >
                {texts.discussion.loadMore}
              </Text>
            </Pressable>
          ) : null}
        </Box>
      )}

      {/* Composer */}
      <CommentComposer
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        isAuthenticated={isAuthenticated}
        isLocked={isLocked}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />

      {/* Error display */}
      {isSubmitError ? (
        <Text role='alert' className='text-sm text-destructive'>
          {submitErrorMessage || texts.discussion.moderationError}
        </Text>
      ) : null}
    </Box>
  );
}
