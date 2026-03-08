import requests
import json

BASE_URL = "http://localhost:8000"

def test_crud():
    # 1. Create a transaction
    print("--- Testing Create ---")
    payload = {"amount": 50.0, "category": "Food"}
    response = requests.post(f"{BASE_URL}/transactions", json=payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    assert response.status_code == 200
    transaction_id = response.json().get("id")

    # 2. Get all transactions
    print("\n--- Testing List ---")
    response = requests.get(f"{BASE_URL}/transactions")
    print(f"Status: {response.status_code}")
    transactions = response.json()
    print(f"Transactions found: {len(transactions)}")
    assert response.status_code == 200
    assert any(t['id'] == transaction_id for t in transactions)

    # 3. Get single transaction
    print(f"\n--- Testing Get Detail (ID: {transaction_id}) ---")
    response = requests.get(f"{BASE_URL}/transactions/{transaction_id}")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    assert response.status_code == 200
    assert response.json()['id'] == transaction_id

    # 4. Update transaction
    print(f"\n--- Testing Update (ID: {transaction_id}) ---")
    update_payload = {"amount": 75.0, "category": "Utilities"}
    response = requests.put(f"{BASE_URL}/transactions/{transaction_id}", json=update_payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    assert response.status_code == 200
    assert response.json()['amount'] == 75.0
    assert response.json()['category'] == "Utilities"

    # 5. Delete transaction
    print(f"\n--- Testing Delete (ID: {transaction_id}) ---")
    response = requests.delete(f"{BASE_URL}/transactions/{transaction_id}")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    assert response.status_code == 200

    # 6. Verify deletion
    print(f"\n--- Verifying Deletion (ID: {transaction_id}) ---")
    response = requests.get(f"{BASE_URL}/transactions/{transaction_id}")
    print(f"Status: {response.status_code}")
    assert response.status_code == 404

    print("\nAll CRUD tests passed!")

if __name__ == "__main__":
    try:
        test_crud()
    except Exception as e:
        print(f"Tests failed: {e}")
