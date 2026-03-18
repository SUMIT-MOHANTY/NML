import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import { AuthContext } from '../context/AuthContext';

// Mock useNavigate
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('Login Component', () => {
  const mockLogin = vi.fn();
  const mockClearError = vi.fn();

  const renderWithAuth = (authContextValue) => {
    return render(
      <MemoryRouter>
        <AuthContext.Provider value={authContextValue}>
          <Login />
        </AuthContext.Provider>
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    mockLogin.mockReset();
    mockClearError.mockReset();
  });

  it('renders login form', () => {
    renderWithAuth({
      login: mockLogin,
      clearError: mockClearError,
      error: null,
      loading: false,
    });

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('validates form inputs', async () => {
    renderWithAuth({
      login: mockLogin,
      clearError: mockClearError,
      error: null,
      loading: false,
    });

    // Submit form without inputs
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Check for validation errors
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });

    // Login should not be called
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('calls login function with form data on submission', async () => {
    mockLogin.mockResolvedValue({});

    renderWithAuth({
      login: mockLogin,
      clearError: mockClearError,
      error: null,
      loading: false,
    });

    // Fill out the form
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'password123' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Check if login was called with correct data
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('displays error message when login fails', async () => {
    renderWithAuth({
      login: mockLogin,
      clearError: mockClearError,
      error: 'Invalid credentials',
      loading: false,
    });

    // Error message should be displayed
    expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
  });

  it('shows loading state during login attempt', () => {
    renderWithAuth({
      login: mockLogin,
      clearError: mockClearError,
      error: null,
      loading: true,
    });

    // Button should show loading text and be disabled
    const button = screen.getByRole('button', { name: /logging in/i });
    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();
  });
});
