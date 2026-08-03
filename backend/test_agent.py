import pytest
import asyncio
from unittest.mock import AsyncMock, patch, MagicMock
from agent import PlaywrightAgent

@pytest.mark.asyncio
@patch("agent.os.makedirs")
@patch("agent.open")
@patch("agent.time.time")
@patch("agent.asyncio.sleep", new_callable=AsyncMock)
async def test_run_prompt_success(mock_sleep, mock_time, mock_open, mock_makedirs):
    # Setup deterministic time
    mock_time.side_effect = [100.0, 161.0]  # start_time, elapsed time

    agent = PlaywrightAgent()

    # Mock _setup to do nothing
    agent._setup = AsyncMock()

    # Mock context and page
    mock_context = MagicMock()
    mock_page = MagicMock()
    mock_page.close = AsyncMock()
    mock_context.new_page = AsyncMock(return_value=mock_page)
    agent.context = mock_context

    # Mock Stealth
    with patch("playwright_stealth.stealth.Stealth") as MockStealth:
        mock_stealth_instance = MagicMock()
        mock_stealth_instance.apply_stealth_async = AsyncMock()
        MockStealth.return_value = mock_stealth_instance

        # Run generator
        results = []
        async for item in agent.run_prompt("test prompt"):
            results.append(item)

        # Verify yields
        assert len(results) == 8
        assert results[0] == {"type": "log", "content": "Navigating to arena.ai/agent..."}
        assert results[1] == {"type": "log", "content": "Injecting prompt with human cadence..."}
        assert results[2] == {"type": "log", "content": "Monitoring DOM for response..."}
        assert results[3] == {"type": "telemetry", "time": "0m 1s", "logs": "Connected to target.\nInjecting prompt...\nWaiting for stream..."}
        assert results[4] == {"type": "telemetry", "time": "1m 1s", "logs": "Streaming complete.\nExtracting codebase payload..."}
        assert results[5] == {"type": "log", "content": "Writing payload to local workspace..."}

        # Check that target_file includes workspace
        assert "workspace" in results[6]["content"]
        assert "Successfully overwrote" in results[6]["content"]

        assert results[7]["type"] == "result"
        assert "Refactored authentication" in results[7]["content"]
        assert "Authenticated via Playwright!" in results[7]["code"]

        # Verify page.close was called
        mock_page.close.assert_awaited_once()

        # Verify file writes
        mock_makedirs.assert_called_once()
        mock_open.assert_called_once()

@pytest.mark.asyncio
@patch("agent.os.makedirs")
@patch("agent.open")
@patch("agent.time.time")
@patch("agent.asyncio.sleep", new_callable=AsyncMock)
async def test_run_prompt_error(mock_sleep, mock_time, mock_open, mock_makedirs):
    # Setup deterministic time
    mock_time.return_value = 100.0

    agent = PlaywrightAgent()

    # Mock _setup to do nothing
    agent._setup = AsyncMock()

    # Mock context and page
    mock_context = MagicMock()
    mock_page = MagicMock()
    mock_page.close = AsyncMock()
    mock_context.new_page = AsyncMock(return_value=mock_page)
    agent.context = mock_context

    # Raise exception when sleep is called
    mock_sleep.side_effect = Exception("Simulated error")

    # Mock Stealth
    with patch("playwright_stealth.stealth.Stealth") as MockStealth:
        mock_stealth_instance = MagicMock()
        mock_stealth_instance.apply_stealth_async = AsyncMock()
        MockStealth.return_value = mock_stealth_instance

        # Run generator
        results = []
        async for item in agent.run_prompt("test prompt"):
            results.append(item)

        # Verify error yield
        assert results[-1]["type"] == "error"
        assert results[-1]["content"] == "Simulated error"

        # Verify page.close was called even though there was an error
        mock_page.close.assert_awaited_once()
