import asyncio
import websockets
import json
import time

async def test_single_run(run_id):
    uri = "ws://localhost:8000/api/chat"
    try:
        async with websockets.connect(uri) as websocket:
            request = {"prompt": f"Test prompt {run_id}"}
            await websocket.send(json.dumps(request))

            # Wait for the result message containing code
            code_received = False
            response_text = ""
            while True:
                response = await websocket.recv()
                data = json.loads(response)

                if data.get("type") == "result":
                    code_received = bool(data.get("code"))
                    response_text = data.get("content", "")
                    break
                elif data.get("type") == "error":
                    print(f"Run {run_id} failed with error: {data.get('content')}")
                    return False

            if code_received and response_text:
                return True
            else:
                print(f"Run {run_id} failed: Code or content missing in result.")
                return False

    except Exception as e:
        print(f"Run {run_id} failed: {e}")
        return False

async def main():
    num_runs = 100
    successful_runs = 0

    print(f"Starting {num_runs} automated WebSocket test runs...")

    for i in range(1, num_runs + 1):
        print(f"Executing run {i}/{num_runs}...")
        success = await test_single_run(i)
        if success:
            successful_runs += 1
        else:
            print(f"Run {i} did not complete successfully.")

        # Add a tiny sleep to avoid overwhelming the server
        await asyncio.sleep(0.5)

    print("=" * 30)
    print("Test Complete")
    print(f"Total Runs: {num_runs}")
    print(f"Successful: {successful_runs}")
    print(f"Failed: {num_runs - successful_runs}")

    if successful_runs == num_runs:
        print("PASS")
    else:
        print("FAIL")

if __name__ == "__main__":
    asyncio.run(main())