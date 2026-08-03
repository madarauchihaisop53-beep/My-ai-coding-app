import pytest
import json
from unittest.mock import patch, AsyncMock, mock_open

from agent import PlaywrightAgent

def file_not_found_side_effect(filename, *args, **kwargs):
    if filename == "auth_state.json":
        raise FileNotFoundError()
    return mock_open()(filename, *args, **kwargs)

def json_decode_error_side_effect(filename, *args, **kwargs):
    if filename == "auth_state.json":
        return mock_open(read_data="{invalid json}")(filename, *args, **kwargs)
    return mock_open()(filename, *args, **kwargs)

def success_side_effect(fake_state):
    def side_effect(filename, *args, **kwargs):
        if filename == "auth_state.json":
            return mock_open(read_data=json.dumps(fake_state))(filename, *args, **kwargs)
        return mock_open()(filename, *args, **kwargs)
    return side_effect

@pytest.mark.asyncio
@patch('agent.async_playwright')
async def test_setup_auth_state_file_not_found(mock_async_playwright):
    mock_playwright = AsyncMock()
    mock_browser = AsyncMock()

    mock_context_manager = AsyncMock()
    mock_context_manager.start.return_value = mock_playwright
    mock_async_playwright.return_value = mock_context_manager

    mock_playwright.chromium.launch.return_value = mock_browser

    agent = PlaywrightAgent()

    with patch("builtins.open", side_effect=file_not_found_side_effect):
        await agent._setup()

    mock_browser.new_context.assert_called_once_with()

@pytest.mark.asyncio
@patch('agent.async_playwright')
async def test_setup_auth_state_json_decode_error(mock_async_playwright):
    mock_playwright = AsyncMock()
    mock_browser = AsyncMock()

    mock_context_manager = AsyncMock()
    mock_context_manager.start.return_value = mock_playwright
    mock_async_playwright.return_value = mock_context_manager

    mock_playwright.chromium.launch.return_value = mock_browser

    agent = PlaywrightAgent()

    with patch("builtins.open", side_effect=json_decode_error_side_effect):
        await agent._setup()

    mock_browser.new_context.assert_called_once_with()

@pytest.mark.asyncio
@patch('agent.async_playwright')
async def test_setup_auth_state_success(mock_async_playwright):
    mock_playwright = AsyncMock()
    mock_browser = AsyncMock()

    mock_context_manager = AsyncMock()
    mock_context_manager.start.return_value = mock_playwright
    mock_async_playwright.return_value = mock_context_manager

    mock_playwright.chromium.launch.return_value = mock_browser

    agent = PlaywrightAgent()
    fake_state = {"cookies": []}

    with patch("builtins.open", side_effect=success_side_effect(fake_state)):
        await agent._setup()

    mock_browser.new_context.assert_called_once_with(storage_state=fake_state)
