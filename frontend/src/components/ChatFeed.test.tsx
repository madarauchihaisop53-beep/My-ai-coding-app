import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ChatFeed, Message } from './ChatFeed';

describe('ChatFeed', () => {
  const mockMessages: Message[] = [
    {
      id: '1',
      role: 'user',
      content: 'Hello, how are you?',
    },
    {
      id: '2',
      role: 'assistant',
      content: '<p>I am doing well, thanks!</p>',
      telemetry: {
        time: '2s',
        logs: 'Some backend logs...',
      }
    }
  ];

  it('renders user and assistant messages correctly', () => {
    render(<ChatFeed messages={mockMessages} />);

    // User message is rendered
    expect(screen.getByText('Hello, how are you?')).toBeInTheDocument();

    // Assistant message text content is rendered
    expect(screen.getByText('I am doing well, thanks!')).toBeInTheDocument();
  });

  it('renders telemetry toggle button when telemetry is present', () => {
    render(<ChatFeed messages={mockMessages} />);

    expect(screen.getByText('Worked for 2s')).toBeInTheDocument();
  });

  it('toggles telemetry logs when button is clicked', () => {
    render(<ChatFeed messages={mockMessages} />);

    const logsText = 'Some backend logs...';

    // Logs should not be visible initially
    expect(screen.queryByText(logsText)).not.toBeInTheDocument();

    // Click the toggle button
    const toggleButton = screen.getByText('Worked for 2s');
    fireEvent.click(toggleButton);

    // Logs should now be visible
    expect(screen.getByText(logsText)).toBeInTheDocument();

    // Click the toggle button again
    fireEvent.click(toggleButton);

    // Logs should be hidden again
    expect(screen.queryByText(logsText)).not.toBeInTheDocument();
  });
});
