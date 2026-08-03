import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatLayout } from './ChatLayout';

// Mock child components to isolate ChatLayout
vi.mock('./ChatFeed', () => ({
  ChatFeed: ({ messages }: any) => <div data-testid="chat-feed">Messages: {messages.length}</div>,
}));

vi.mock('./CodeView', () => ({
  CodeView: ({ code }: any) => <div data-testid="code-view">{code}</div>,
}));

describe('ChatLayout', () => {
  const defaultProps = {
    messages: [],
    code: 'const a = 1;',
    onSendMessage: vi.fn(),
    onViewChange: vi.fn(),
  };

  it('renders child components correctly', () => {
    render(<ChatLayout {...defaultProps} />);

    expect(screen.getByTestId('chat-feed')).toBeInTheDocument();
    expect(screen.getByTestId('code-view')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Request changes, add new features, ask for anything')).toBeInTheDocument();
  });

  it('calls onSendMessage with correct input when form is submitted via button', async () => {
    const user = userEvent.setup();
    const onSendMessageMock = vi.fn();
    render(<ChatLayout {...defaultProps} onSendMessage={onSendMessageMock} />);

    const input = screen.getByPlaceholderText('Request changes, add new features, ask for anything');
    const submitButton = input.closest('div')?.querySelector('button:last-child'); // The submit button is the last child of the flex container

    expect(submitButton).toBeInTheDocument();

    await user.type(input, 'Hello World');
    fireEvent.click(submitButton!);

    expect(onSendMessageMock).toHaveBeenCalledWith('Hello World');
    expect(input).toHaveValue(''); // Input should be cleared
  });

  it('calls onSendMessage with correct input when Enter key is pressed', async () => {
    const user = userEvent.setup();
    const onSendMessageMock = vi.fn();
    render(<ChatLayout {...defaultProps} onSendMessage={onSendMessageMock} />);

    const input = screen.getByPlaceholderText('Request changes, add new features, ask for anything');

    await user.type(input, 'Testing Enter{enter}');

    expect(onSendMessageMock).toHaveBeenCalledWith('Testing Enter');
    expect(input).toHaveValue('');
  });

  it('does not call onSendMessage when Shift+Enter is pressed', async () => {
    const user = userEvent.setup();
    const onSendMessageMock = vi.fn();
    render(<ChatLayout {...defaultProps} onSendMessage={onSendMessageMock} />);

    const input = screen.getByPlaceholderText('Request changes, add new features, ask for anything');

    await user.type(input, 'Shift Enter{shift>}{enter}{/shift}');

    expect(onSendMessageMock).not.toHaveBeenCalled();
    expect(input).toHaveValue('Shift Enter\n');
  });

  it('does not call onSendMessage when input is empty or whitespace', async () => {
    const user = userEvent.setup();
    const onSendMessageMock = vi.fn();
    render(<ChatLayout {...defaultProps} onSendMessage={onSendMessageMock} />);

    const input = screen.getByPlaceholderText('Request changes, add new features, ask for anything');
    const submitButton = input.closest('div')?.querySelector('button:last-child');

    // Test empty submit
    fireEvent.click(submitButton!);
    expect(onSendMessageMock).not.toHaveBeenCalled();

    // Test whitespace submit
    await user.type(input, '   ');
    fireEvent.click(submitButton!);
    expect(onSendMessageMock).not.toHaveBeenCalled();
  });

  it('calls onViewChange appropriately when scrolled', () => {
    const onViewChangeMock = vi.fn();
    render(<ChatLayout {...defaultProps} onViewChange={onViewChangeMock} />);

    const scrollContainer = screen.getByTestId('chat-feed').closest('.overflow-x-auto');
    expect(scrollContainer).toBeInTheDocument();

    if (scrollContainer) {
      // Mock properties for testing
      Object.defineProperty(scrollContainer, 'clientWidth', { configurable: true, value: 1000 });
      Object.defineProperty(scrollContainer, 'scrollLeft', { configurable: true, value: 600 });

      fireEvent.scroll(scrollContainer);

      expect(onViewChangeMock).toHaveBeenCalledWith('code');

      Object.defineProperty(scrollContainer, 'scrollLeft', { configurable: true, value: 400 });

      fireEvent.scroll(scrollContainer);

      expect(onViewChangeMock).toHaveBeenCalledWith('chat');
    }
  });
});
