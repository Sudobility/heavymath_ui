import type { CommentData } from '@sudobility/heavymath_indexer_client';
import { Box } from '@sudobility/ui/components';
import { CommentItem } from './CommentItem';

export interface CommentThreadProps {
  comment: CommentData;
  currentAddress?: string;
  isAdmin?: boolean;
  onReply?: (comment: CommentData) => void;
  onDelete?: (commentId: number) => void;
  deletingCommentId?: number | null;
}

/** A top-level comment with its replies under it. */
export function CommentThread({
  comment,
  currentAddress,
  isAdmin,
  onReply,
  onDelete,
  deletingCommentId,
}: CommentThreadProps) {
  return (
    <Box className='border-b border-border last:border-b-0'>
      <CommentItem
        comment={comment}
        currentAddress={currentAddress}
        isAdmin={isAdmin}
        onReply={onReply}
        onDelete={onDelete}
        isDeleting={deletingCommentId === comment.id}
      />

      {/* Replies (flattened level 2) */}
      {comment.replies && comment.replies.length > 0 ? (
        <Box className='mb-2'>
          {comment.replies.map(reply => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentAddress={currentAddress}
              isAdmin={isAdmin}
              onReply={onReply}
              onDelete={onDelete}
              isDeleting={deletingCommentId === reply.id}
              indented
            />
          ))}
        </Box>
      ) : null}
    </Box>
  );
}
