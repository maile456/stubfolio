import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('Stubfolio App End-to-End Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('boots immediately with 8 curated 2026 demo tickets and zero empty wall', () => {
    render(<App />);
    expect(screen.getByText('2026 人生入场券')).toBeInTheDocument();
    expect(screen.getByText('花样年华 · 4K 导演修复版')).toBeInTheDocument();
    expect(screen.getByText('PVG')).toBeInTheDocument();
    expect(screen.getByText('KIX')).toBeInTheDocument();
    expect(screen.getByText('直岛 · 地中美术馆常设展')).toBeInTheDocument();
  });

  it('filters tickets by category and live keyword search', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /展览/ }));
    expect(screen.getByText('直岛 · 地中美术馆常设展')).toBeInTheDocument();
    expect(screen.queryByText('花样年华 · 4K 导演修复版')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /全部票根/ }));
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: '江之电' } });
    expect(screen.getByText('镰仓')).toBeInTheDocument();
    expect(screen.queryByText('坂本龙一作品室内致敬音乐会')).not.toBeInTheDocument();
  });

  it('inspects a ticket, punches/tears stub, and saves a backside memory note', () => {
    render(<App />);

    // Open the untorn Osaka flight ticket
    const flightCard = screen.getByRole('button', { name: /上海浦东 → 大阪关西/ });
    fireEvent.click(flightCard);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('未检票 · 可体验撕票')).toBeInTheDocument();

    // Punch & tear stub
    fireEvent.click(screen.getByRole('button', { name: '检票撕副券' }));
    expect(screen.getByText('已检票撕券')).toBeInTheDocument();

    // Flip to back and update keepsake note
    fireEvent.click(screen.getByRole('button', { name: '翻面写记忆' }));
    const textarea = screen.getByPlaceholderText(/写下那一刻的天气/);
    fireEvent.change(textarea, { target: { value: '关西机场落地第一口冰美式超好喝！' } });
    fireEvent.click(screen.getByRole('button', { name: '保存背面手账' }));

    expect(screen.getByText('背面手账记忆已保存')).toBeInTheDocument();
  });

  it('creates a new custom ticket in the Ticket Press drawer and persists it', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '印制票根' }));
    const titleInput = screen.getByLabelText(/主标题/);
    fireEvent.change(titleInput, { target: { value: '千与千寻 · 交响配乐放映' } });

    fireEvent.click(screen.getByRole('button', { name: '印制并收入票夹' }));
    expect(screen.getByText('千与千寻 · 交响配乐放映')).toBeInTheDocument();

    const stored = window.localStorage.getItem('stubfolio_tickets_v1');
    expect(stored).toContain('千与千寻 · 交响配乐放映');
  });

  it('switches desk themes, toggles EN/ZH language, and opens Poster Studio', async () => {
    render(<App />);

    // Switch desk theme to Midnight Cinema
    const midnightButtons = screen.getAllByRole('button', { name: '深夜放映厅' });
    fireEvent.click(midnightButtons[0]);
    expect(document.documentElement.getAttribute('data-desk')).toBe('midnight');

    // Toggle to English
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Language' }));
    expect(screen.getByText('2026 Curated Stub Archive')).toBeInTheDocument();

    // Open Poster Wall Studio
    const posterBtns = screen.getAllByRole('button', { name: /Poster Wall/ });
    fireEvent.click(posterBtns[0]);
    await waitFor(() => {
      expect(screen.getByLabelText('Annual Ticket Wall Poster Preview')).toBeInTheDocument();
    });

    // Switch layout to Filmstrip and download
    fireEvent.click(screen.getByRole('button', { name: 'Film Strip Reel' }));
    fireEvent.click(screen.getByRole('button', { name: /Download 2x HD PNG/ }));
    await waitFor(() => {
      expect(screen.getByText('HD annual poster PNG downloaded')).toBeInTheDocument();
    });
  });
});
