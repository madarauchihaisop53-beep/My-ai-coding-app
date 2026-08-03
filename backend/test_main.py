from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock
from main import app
import json
import pytest

client = TestClient(app)

def test_websocket_endpoint_success():
    """Test successful websocket communication."""
    with patch("main.PlaywrightAgent") as MockAgent:
        instance = MockAgent.return_value

        async def mock_run_prompt(prompt):
            assert prompt == "Test prompt"
            yield {"type": "log", "content": "Running test"}
            yield {"type": "result", "content": "Success", "code": "print('ok')"}

        instance.run_prompt = mock_run_prompt
        instance.close = AsyncMock()

        with client.websocket_connect("/api/chat") as websocket:
            websocket.send_json({"prompt": "Test prompt"})

            data1 = websocket.receive_json()
            assert data1 == {"type": "log", "content": "Running test"}

            data2 = websocket.receive_json()
            assert data2 == {"type": "result", "content": "Success", "code": "print('ok')"}

        instance.close.assert_awaited_once()

def test_websocket_endpoint_disconnect():
    """Test websocket disconnect handling."""
    with patch("main.PlaywrightAgent") as MockAgent:
        instance = MockAgent.return_value
        instance.close = AsyncMock()

        with client.websocket_connect("/api/chat") as websocket:
            websocket.close()

        instance.close.assert_awaited_once()

def test_websocket_endpoint_invalid_json():
    """Test websocket when invalid JSON is sent."""
    with patch("main.PlaywrightAgent") as MockAgent:
        instance = MockAgent.return_value
        instance.close = AsyncMock()

        with pytest.raises(json.decoder.JSONDecodeError):
            with client.websocket_connect("/api/chat") as websocket:
                websocket.send_text("Invalid JSON")
                websocket.receive_text()

        instance.close.assert_awaited_once()
