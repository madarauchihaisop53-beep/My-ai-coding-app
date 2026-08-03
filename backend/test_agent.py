import pytest
import asyncio
from backend.agent import PlaywrightAgent

@pytest.mark.asyncio
async def test_run_prompt_error_handling(mocker):
    agent = PlaywrightAgent()

    mocker.patch.object(agent, '_setup', return_value=None)

    mock_context = mocker.AsyncMock()
    mock_page = mocker.AsyncMock()
    mock_context.new_page.return_value = mock_page
    agent.context = mock_context

    mocker.patch('playwright_stealth.stealth.Stealth.apply_stealth_async', new_callable=mocker.AsyncMock)

    mocker.patch('asyncio.sleep', side_effect=Exception("Simulated error"))

    results = []
    async for item in agent.run_prompt("test prompt"):
        results.append(item)

    error_result = next((item for item in results if item.get("type") == "error"), None)
    assert error_result is not None
    assert error_result["content"] == "Simulated error"

    mock_page.close.assert_awaited_once()
