import { useCallback } from 'react';
import type { CommentData } from '@sudobility/heavymath_indexer_client';
import { Box, Markdown, Pressable, Text, cn } from '@sudobility/ui/components';
import { avatarColorClass } from '../common/avatarColors';
import { useTexts } from '../host';
import { fill, type HeavymathTexts } from '../texts';
import { formatAddress } from '@sudobility/heavymath_lib';

export interface CommentItemProps {
  comment: CommentData;
  currentAddress?: string;
  isAdmin?: boolean;
  onReply?: (comment: CommentData) => void;
  onDelete?: (commentId: number) => void;
  isDeleting?: boolean;
  indented?: boolean;
}

function timeAgo(dateStr: string, texts: HeavymathTexts): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return texts.discussion.timeJustNow;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return fill(texts.discussion.timeMinutesAgo, { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return fill(texts.discussion.timeHoursAgo, { count: hours });
  const days = Math.floor(hours / 24);
  return fill(texts.discussion.timeDaysAgo, { count: days });
}

/** One comment: author, age, Markdown body, reply and delete. */
export function CommentItem({
  comment,
  currentAddress,
  isAdmin = false,
  onReply,
  onDelete,
  isDeleting = false,
  indented = false,
}: CommentItemProps) {
  const texts = useTexts();
  const canDelete =
    !comment.isDeleted &&
    (currentAddress?.toLowerCase() === comment.authorAddress || isAdmin);

  const handleDelete = useCallback(() => {
    if (onDelete && canDelete) {
      onDelete(comment.id);
    }
  }, [onDelete, canDelete, comment.id]);

  const handleReply = useCallback(() => {
    if (onReply) {
      onReply(comment);
    }
  }, [onReply, comment]);

  return (
    <Box className={indented ? 'ml-8 pl-4 border-l-2 border-border' : ''}>
      <Box className='flex flex-row items-start gap-3 py-3'>
        {/* Identicon: a colour derived from the address. */}
        <Box
          className={cn(
            'w-8 h-8 rounded-full flex-shrink-0',
            avatarColorClass(comment.authorAddress)
          )}
        >
          {null}
        </Box>

        <Box className='flex-1 min-w-0'>
          {/* Header: address + time */}
          <Box className='flex flex-row items-center gap-2'>
            <Text as='span' className='text-sm font-medium text-foreground'>
              {formatAddress(comment.authorAddress)}
            </Text>
            <Text as='span' className='text-sm text-muted-foreground'>
              {timeAgo(comment.createdAt, texts)}
            </Text>
          </Box>

          {/* Content */}
          <Box className='mt-1 text-sm text-foreground'>
            {comment.mentionedAddress ? (
              <Text as='span' className='text-sm text-primary font-medium mr-1'>
                @{formatAddress(comment.mentionedAddress)}
              </Text>
            ) : null}
            {comment.isDeleted ? (
              <Text as='span' className='text-sm italic text-muted-foreground'>
                [{texts.discussion.commentDeleted}]
              </Text>
            ) : (
              <Box className='text-sm text-foreground'>
                <Markdown variant='comment'>{comment.content}</Markdown>
              </Box>
            )}
          </Box>

          {/* Actions */}
          {!comment.isDeleted ? (
            <Box className='flex flex-row items-center gap-3 mt-1'>
              {onReply ? (
                <Pressable onClick={handleReply}>
                  <Text
                    as='span'
                    className='text-xs text-muted-foreground hover:text-foreground'
                  >
                    {texts.discussion.reply}
                  </Text>
                </Pressable>
              ) : null}
              {canDelete ? (
                <Pressable onClick={handleDelete} disabled={isDeleting}>
                  <Text
                    as='span'
                    className='text-xs text-destructive hover:text-destructive/80'
                  >
                    {isDeleting
                      ? texts.common.pendingEllipsis
                      : texts.discussion.delete}
                  </Text>
                </Pressable>
              ) : null}
            </Box>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
}
