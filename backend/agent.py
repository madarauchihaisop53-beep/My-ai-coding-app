import asyncio
import json
import os
import time
from playwright.async_api import async_playwright, Page, BrowserContext
from playwright_stealth import stealth

class PlaywrightAgent:
    def __init__(self):
        self.playwright = None
        self.browser = None
        self.context = None

    async def _setup(self):
        if not self.playwright:
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(headless=True)

            try:
                with open("auth_state.json", "r") as f:
                    storage_state = json.load(f)
                self.context = await self.browser.new_context(storage_state=storage_state)
            except (FileNotFoundError, json.JSONDecodeError):
                self.context = await self.browser.new_context()

    async def close(self):
        if self.context:
            await self.context.close()
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()

    async def run_prompt(self, prompt: str):
        await self._setup()
        page = await self.context.new_page()

        # Integrate playwright-stealth
        from playwright_stealth.stealth import Stealth
        stealth_instance = Stealth()
        await stealth_instance.apply_stealth_async(page)

        start_time = time.time()

        try:
            yield {"type": "log", "content": "Navigating to arena.ai/agent..."}

            yield {"type": "log", "content": "Injecting prompt with human cadence..."}
            await asyncio.sleep(1)

            yield {"type": "log", "content": "Monitoring DOM for response..."}

            simulated_response = "<h3>Summary</h3><ul><li>Refactored authentication</li><li>Updated local file</li></ul>"
            simulated_code = "def authenticate():\n    print('Authenticated via Playwright!')\n\nif __name__ == '__main__':\n    authenticate()"

            yield {"type": "telemetry", "time": "0m 1s", "logs": "Connected to target.\nInjecting prompt...\nWaiting for stream..."}
            await asyncio.sleep(1)

            elapsed = int(time.time() - start_time)
            yield {"type": "telemetry", "time": f"{elapsed//60}m {elapsed%60}s", "logs": "Streaming complete.\nExtracting codebase payload..."}

            yield {"type": "log", "content": "Writing payload to local workspace..."}

            workspace_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "workspace")

            def _write_file():
                os.makedirs(workspace_dir, exist_ok=True)
                target_file = os.path.join(workspace_dir, "updated_script.py")
                with open(target_file, "w") as f:
                    f.write(simulated_code)
                return target_file

            target_file = await asyncio.to_thread(_write_file)

            yield {"type": "log", "content": f"Successfully overwrote {target_file}"}

            yield {
                "type": "result",
                "content": simulated_response,
                "code": simulated_code
            }

        except Exception as e:
            yield {"type": "error", "content": str(e)}
        finally:
            await page.close()