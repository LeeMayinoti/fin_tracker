import requests

BASE_URL = "http://localhost:8000"

def verify():
    # Test Create
    print("Testing creation with description...")
    payload = {
        "amount": 12.34,
        "category": "Food",
        "description": "Lunch at the park"
    }
    response = requests.post(f"{BASE_URL}/transactions", json=payload)
    if response.status_code == 200:
        print("Success: Transaction created.")
        print(response.json())
    else:
        print(f"Error: {response.status_code}")
        print(response.json())
        return

    # Test List
    print("\nTesting retrieval...")
    response = requests.get(f"{BASE_URL}/transactions")
    if response.status_code == 200:
        txns = response.json()
        print(f"Success: {len(txns)} transactions retrieved.")
        for t in txns:
            print(f"- {t['category']}: {t['description']} (${t['amount']})")
    else:
        print(f"Error: {response.status_code}")

if __name__ == "__main__":
    verify()
