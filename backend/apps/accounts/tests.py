from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()


class AuthAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.signup_url = '/api/auth/signup/'
        self.login_url = '/api/auth/login/'
        self.me_url = '/api/auth/me/'

        self.user_data = {
            'username': 'testexplorer',
            'email': 'explorer@globetrotter.com',
            'password': 'password123',
            'password_confirm': 'password123',
            'first_name': 'Test',
            'last_name': 'Explorer',
        }

    def test_signup_successful(self):
        response = self.client.post(self.signup_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['email'], self.user_data['email'])
        self.assertNotIn('password', response.data['user'])

    def test_signup_duplicate_email(self):
        self.client.post(self.signup_url, self.user_data, format='json')
        duplicate_data = self.user_data.copy()
        duplicate_data['username'] = 'anotheruser'
        response = self.client.post(self.signup_url, duplicate_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_signup_duplicate_username(self):
        self.client.post(self.signup_url, self.user_data, format='json')
        duplicate_data = self.user_data.copy()
        duplicate_data['email'] = 'different@globetrotter.com'
        response = self.client.post(self.signup_url, duplicate_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', response.data)

    def test_signup_password_mismatch(self):
        mismatch_data = self.user_data.copy()
        mismatch_data['password_confirm'] = 'differentpassword'
        response = self.client.post(self.signup_url, mismatch_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_successful_with_username(self):
        self.client.post(self.signup_url, self.user_data, format='json')
        login_data = {
            'username': 'testexplorer',
            'password': 'password123',
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
        self.assertIn('user', response.data)
        self.assertNotIn('password', response.data['user'])

    def test_login_successful_with_email(self):
        self.client.post(self.signup_url, self.user_data, format='json')
        login_data = {
            'username': 'explorer@globetrotter.com',
            'password': 'password123',
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)

    def test_login_invalid_password(self):
        self.client.post(self.signup_url, self.user_data, format='json')
        login_data = {
            'username': 'testexplorer',
            'password': 'wrongpassword',
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_me_with_authenticated_token(self):
        signup_res = self.client.post(self.signup_url, self.user_data, format='json')
        token = signup_res.data['token']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get(self.me_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'testexplorer')
        self.assertEqual(response.data['email'], 'explorer@globetrotter.com')
        self.assertNotIn('password', response.data)

    def test_me_without_token_unauthorized(self):
        self.client.credentials()  # Clear credentials
        response = self.client.get(self.me_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
