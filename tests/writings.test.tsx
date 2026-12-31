import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { WritingsSection } from '../src';
import { renderWithHost } from './render';

// Loaded articles, as `useWritings` of the lib returns them.
const ARTICLES = [
  {
    slug: 'first',
    title: '最初',
    body: '本文 **太字**',
    mediumUrl: 'https://medium.test/first',
  },
  { slug: 'second', title: 'Second', body: 'Two', mediumUrl: '' },
];

const props = {
  articles: ARTICLES,
  isLoading: false,
  onSelectArticle: () => {},
  onBackToNavigation: () => {},
};

describe('WritingsSection', () => {
  it('lists the articles and shows the first one as an article', () => {
    renderWithHost(<WritingsSection {...props} />);
    expect(screen.getAllByText('最初')).not.toHaveLength(0);
    expect(screen.getByText('Second')).toBeInTheDocument();
    expect(screen.getByText('太字').tagName).toBe('STRONG');
    expect(screen.getByText('太字').closest('article')).toHaveClass('prose');
    expect(
      screen.getByRole('link', { name: /Read on Medium/ })
    ).toHaveAttribute('href', 'https://medium.test/first');
  });

  it('keeps tables and safe HTML of an article, never scripts', () => {
    const body = [
      '## Part',
      '',
      '| A | B |',
      '|---|---|',
      '| 1 | 2 |',
      '',
      '<b>raw</b>',
      '',
      '<script>alert(1)</script><img src=x onerror=alert(1)>',
    ].join('\n');
    const { container } = renderWithHost(
      <WritingsSection
        {...props}
        articles={[{ slug: 'a', title: 'A', body, mediumUrl: '' }]}
      />
    );
    const article = container.querySelector('article') as HTMLElement;
    expect(article).toHaveClass('prose', 'lg:prose-lg', 'prose-h2:text-2xl');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Part');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByRole('cell')).toHaveLength(2);
    // The app's own files: their HTML is kept (sanitised).
    expect(article.querySelector('b')).toHaveTextContent('raw');
    expect(article.querySelector('script')).toBeNull();
    expect(article.querySelector('img')?.getAttribute('onerror')).toBeNull();
  });

  it('selects an article through the host', () => {
    const onSelectArticle = vi.fn();
    renderWithHost(
      <WritingsSection
        {...props}
        selectedSlug='second'
        onSelectArticle={onSelectArticle}
      />
    );
    expect(screen.getByText('Two')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Read on Medium/ })).toBeNull();
    // On a narrow screen the list is behind the article (hidden from
    // assistive technology), so it is found by its text.
    fireEvent.click(screen.getByText('最初'));
    expect(onSelectArticle).toHaveBeenCalledWith('first');
  });

  it('says it is loading, then that nothing could be loaded', () => {
    const { rerender } = renderWithHost(
      <WritingsSection {...props} articles={[]} isLoading />
    );
    expect(screen.getByText('Loading article...')).toBeInTheDocument();
    rerender(<WritingsSection {...props} articles={[]} />);
    expect(screen.getByText('Could not load article')).toBeInTheDocument();
  });
});
