import { render, screen } from '@testing-library/react';
import Header from '../Header';

describe('Header', () => {
  it('renders the site title', () => {
    render(<Header />);

    const titleElement = screen.getByText(/ひーちmamasan/i);

    expect(titleElement).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    render(<Header />);

    expect(screen.getByText('ホーム')).toBeInTheDocument();
    expect(screen.getByText('ブログ')).toBeInTheDocument();
    expect(screen.getByText('プロフィール')).toBeInTheDocument();
    expect(screen.getByText('お問い合わせ')).toBeInTheDocument();
  });
});
