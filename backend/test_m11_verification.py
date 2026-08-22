import os
import django
import uuid

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()

def run_tests():
    print("--- STARTING MILESTONE 11 VERIFICATION TESTS ---")
    client = APIClient()

    # 1. Create a test user
    username = f"testuser_{uuid.uuid4().hex[:8]}"
    email = f"{username}@example.com"
    password = "OriginalPassword123"

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name="Test",
        last_name="User"
    )
    print(f"[OK] Test user created: {username}")

    # Authenticate client
    client.force_authenticate(user=user)

    # 2. Test GET /api/auth/me/
    res = client.get('/api/auth/me/')
    assert res.status_code == status.HTTP_200_OK, f"GET /api/auth/me/ failed: {res.data}"
    data = res.data
    assert data['email'] == email
    assert data['username'] == username
    assert data['preferred_currency'] == 'USD'
    assert data['travel_style'] == 'Balanced'
    print("[OK] GET /api/auth/me/ returned correct initial profile")

    # 3. Test PATCH /api/auth/me/ (Profile Update & Travel Preferences)
    update_payload = {
        'full_name': 'Alex Explorer',
        'bio': 'Passionate about mountain hiking and ancient history.',
        'avatar_url': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
        'preferred_currency': 'EUR',
        'travel_style': 'Adventure'
    }
    res = client.patch('/api/auth/me/', update_payload, format='json')
    assert res.status_code == status.HTTP_200_OK, f"PATCH /api/auth/me/ failed: {res.data}"
    updated_data = res.data
    assert updated_data['full_name'] == 'Alex Explorer'
    assert updated_data['first_name'] == 'Alex'
    assert updated_data['last_name'] == 'Explorer'
    assert updated_data['bio'] == 'Passionate about mountain hiking and ancient history.'
    assert updated_data['avatar_url'] == 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
    assert updated_data['preferred_currency'] == 'EUR'
    assert updated_data['travel_style'] == 'Adventure'
    print("[OK] PATCH /api/auth/me/ updated profile & travel preferences successfully")

    # Verify DB persistence
    user.refresh_from_db()
    assert user.first_name == 'Alex'
    assert user.last_name == 'Explorer'
    assert user.bio == 'Passionate about mountain hiking and ancient history.'
    assert user.preferred_currency == 'EUR'
    assert user.travel_style == 'Adventure'
    print("[OK] Profile changes verified persistent in PostgreSQL")

    # 4. Test Protected Identity Field Immutability (Email / Username)
    res = client.patch('/api/auth/me/', {'email': 'hacker@example.com', 'username': 'hackedusername'}, format='json')
    assert res.status_code == status.HTTP_200_OK
    user.refresh_from_db()
    assert user.email == email, "Protected email field was illegally mutated!"
    assert user.username == username, "Protected username field was illegally mutated!"
    print("[OK] Protected identity fields (email, username) enforced read-only")

    # 5. Test Change Password - Wrong Current Password
    res = client.post('/api/auth/change-password/', {
        'current_password': 'WrongPassword999',
        'new_password': 'NewPassword123',
        'confirm_new_password': 'NewPassword123'
    }, format='json')
    assert res.status_code == status.HTTP_400_BAD_REQUEST
    assert 'current_password' in res.data or 'non_field_errors' in res.data
    print("[OK] Change password correctly rejected invalid current password")

    # 6. Test Change Password - Password Mismatch
    res = client.post('/api/auth/change-password/', {
        'current_password': password,
        'new_password': 'NewPassword123',
        'confirm_new_password': 'DifferentPassword456'
    }, format='json')
    assert res.status_code == status.HTTP_400_BAD_REQUEST
    print("[OK] Change password correctly rejected password mismatch")

    # 7. Test Change Password - Success
    new_pass = "NewSecurePassword456"
    res = client.post('/api/auth/change-password/', {
        'current_password': password,
        'new_password': new_pass,
        'confirm_new_password': new_pass
    }, format='json')
    assert res.status_code == status.HTTP_200_OK, f"Change password failed: {res.data}"
    user.refresh_from_db()
    assert user.check_password(new_pass), "New password was not set on user"
    assert not user.check_password(password), "Old password still works!"
    print("[OK] Password changed successfully and old password no longer works")

    # 8. Test Account Deletion
    res = client.delete('/api/auth/delete-account/')
    assert res.status_code == status.HTTP_200_OK, f"DELETE /api/auth/delete-account/ failed: {res.data}"
    assert not User.objects.filter(id=user.id).exists(), "User still exists in DB after deletion"
    print("[OK] Account deleted successfully from PostgreSQL")

    print("\n[SUCCESS] ALL MILESTONE 11 VERIFICATION TESTS PASSED SUCCESSFULLY!")

if __name__ == '__main__':
    run_tests()
