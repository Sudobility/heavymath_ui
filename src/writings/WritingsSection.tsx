import { useState, useCallback } from 'react';
import type { WritingsArticle } from '@sudobility/heavymath_lib';
import {
  Box,
  Markdown,
  MasterDetailLayout,
  Pressable,
  Text,
  cn,
} from '@sudobility/ui/components';
import { Icon, useTexts } from '../host';

export interface WritingsSectionProps {
  /**
   * The loaded articles and whether they are still loading: what
   * `useWritings({ lang, articles, baseUrl })` of `@sudobility/heavymath_lib`
   * returns.
   */
  articles: readonly WritingsArticle[];
  isLoading: boolean;
  /** Currently selected article slug from URL params */
  selectedSlug?: string;
  /** Called when user selects an article */
  onSelectArticle: (slug: string) => void;
  /** Called when user navigates back on mobile */
  onBackToNavigation: () => void;
}

/** The app's long-form articles: a list beside the selected article. */
export function WritingsSection({
  articles,
  isLoading: loading,
  selectedSlug: selectedSlugProp,
  onSelectArticle,
  onBackToNavigation,
}: WritingsSectionProps) {
  const texts = useTexts();

  const [mobileView, setMobileView] = useState<'navigation' | 'content'>(
    selectedSlugProp ? 'content' : 'navigation'
  );

  const selectedSlug =
    selectedSlugProp || (articles.length > 0 ? articles[0].slug : null);

  const handleSelect = useCallback(
    (articleSlug: string) => {
      onSelectArticle(articleSlug);
      setMobileView('content');
    },
    [onSelectArticle]
  );

  const selectedArticle = articles.find(a => a.slug === selectedSlug);

  const masterContent = (
    <Box className='space-y-1 p-2'>
      {articles.map(article => {
        const isSelected = article.slug === selectedSlug;
        // The look of the shared `MasterListItem`, which takes no icon.
        return (
          <Pressable
            key={article.slug}
            onClick={() => handleSelect(article.slug)}
            className='relative flex flex-row items-start p-4 transition-all border-b border-border last:border-b-0 group'
          >
            {isSelected ? (
              <Box className='absolute inset-1 bg-primary/10 rounded-lg pointer-events-none'>
                {null}
              </Box>
            ) : null}
            <Box className='relative z-10 flex flex-row items-start w-full'>
              <Icon
                name='document'
                className={cn(
                  'h-5 w-5 mt-0.5 mr-3 flex-shrink-0 transition-colors',
                  isSelected
                    ? 'text-primary'
                    : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
              <Box className='flex-1 min-w-0'>
                <Text
                  as='div'
                  className={cn(
                    'text-base font-medium transition-colors',
                    isSelected ? 'text-primary' : 'text-foreground'
                  )}
                >
                  {article.title}
                </Text>
              </Box>
            </Box>
          </Pressable>
        );
      })}
    </Box>
  );

  const status = (message: string) => (
    <Box className='flex items-center justify-center h-full'>
      <Text className='text-base text-muted-foreground'>{message}</Text>
    </Box>
  );

  const detailContent = selectedArticle ? (
    <Box className='p-4 md:p-6 overflow-y-auto h-full'>
      <Markdown variant='article'>{selectedArticle.body}</Markdown>
      {selectedArticle.mediumUrl ? (
        <Box className='mt-8 pt-4 border-t border-border'>
          <Pressable
            href={selectedArticle.mediumUrl}
            target='_blank'
            className='inline'
          >
            <Text as='span' className='text-base text-primary hover:underline'>
              {texts.writings.readOnMedium} →
            </Text>
          </Pressable>
        </Box>
      ) : null}
    </Box>
  ) : loading ? (
    status(texts.writings.loadingArticle)
  ) : (
    status(texts.writings.errorLoading)
  );

  return (
    <MasterDetailLayout
      masterTitle={texts.writings.title}
      backButtonText={texts.writings.back}
      masterContent={masterContent}
      detailContent={detailContent}
      detailTitle={selectedArticle?.title}
      mobileView={mobileView}
      onBackToNavigation={() => {
        setMobileView('navigation');
        onBackToNavigation();
      }}
    />
  );
}
