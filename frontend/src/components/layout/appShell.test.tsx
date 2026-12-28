import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../../App';
import { ThemeProvider } from '../../context/ThemeContext';

function renderApp(initialPath = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('UI Kit Gallery, ThemeToggle, dan AppShell', () => {
  it('merender UI Kit standalone di / tanpa sidebar penuh', () => {
    renderApp('/');

    expect(
      screen.getByRole('heading', { level: 1, name: 'KaryakuTools UI Kit' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Langsung ke katalog komponen' }),
    ).toHaveAttribute('href', '#ui-kit-main');
    expect(
      screen.queryByRole('button', { name: 'Lipat sidebar' }),
    ).not.toBeInTheDocument();
  });

  it('toggle tema mengubah atribut data-theme antara light dan dark', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-theme', 'light');
    renderApp('/');

    const toggle = screen.getByRole('button', { name: 'Ganti ke mode gelap' });
    await user.click(toggle);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    const toggleBack = screen.getByRole('button', { name: 'Ganti ke mode terang' });
    await user.click(toggleBack);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('AppShell di /privacy mendukung drawer mobile Escape dan lipat sidebar desktop', async () => {
    const user = userEvent.setup();
    renderApp('/privacy');

    const menuBtn = screen.getByRole('button', { name: 'Buka menu navigasi' });
    await user.click(menuBtn);
    expect(
      screen.getByRole('dialog', { name: 'Navigasi alat KaryakuTools' }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Navigasi alat KaryakuTools' }),
    ).not.toBeInTheDocument();

    const collapseBtn = screen.getByRole('button', { name: 'Lipat sidebar' });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    await user.click(collapseBtn);
    expect(screen.getByRole('button', { name: 'Perluas sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
