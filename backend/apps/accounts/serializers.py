from rest_framework import serializers
from django.contrib.auth import authenticate, get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'bio',
            'avatar_url',
            'preferred_currency',
            'travel_style',
            'date_joined',
        ]
        read_only_fields = ['id', 'username', 'email', 'date_joined']

    def get_full_name(self, obj):
        name = f"{obj.first_name or ''} {obj.last_name or ''}".strip()
        return name if name else obj.username

    def update(self, instance, validated_data):
        full_name = self.initial_data.get('full_name') or self.initial_data.get('name')
        if full_name is not None:
            parts = full_name.strip().split(' ', 1)
            instance.first_name = parts[0]
            instance.last_name = parts[1] if len(parts) > 1 else ''
        
        return super().update(instance, validated_data)


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, min_length=6)
    confirm_new_password = serializers.CharField(required=False, write_only=True)
    password_confirm = serializers.CharField(required=False, write_only=True)
    confirm_password = serializers.CharField(required=False, write_only=True)

    def validate(self, attrs):
        user = self.context['request'].user
        current_password = attrs.get('current_password')
        new_password = attrs.get('new_password')
        confirm = (
            attrs.get('confirm_new_password') or 
            attrs.get('password_confirm') or 
            attrs.get('confirm_password')
        )

        if not user.check_password(current_password):
            raise serializers.ValidationError({'current_password': "Current password is incorrect."})

        if not confirm:
            raise serializers.ValidationError({'confirm_new_password': "Password confirmation is required."})

        if new_password != confirm:
            raise serializers.ValidationError({'confirm_new_password': "New password and confirmation do not match."})

        return attrs



class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6, style={'input_type': 'password'})
    password_confirm = serializers.CharField(write_only=True, required=False, style={'input_type': 'password'})
    password_confirmation = serializers.CharField(write_only=True, required=False, style={'input_type': 'password'})

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'password',
            'password_confirm',
            'password_confirmation',
            'first_name',
            'last_name',
        ]
        extra_kwargs = {
            'email': {'required': True},
            'username': {'required': True},
        }

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("A user with this username already exists.")
        return value

    def validate(self, attrs):
        confirm = attrs.get('password_confirm') or attrs.get('password_confirmation')
        if confirm and attrs.get('password') != confirm:
            raise serializers.ValidationError({'password_confirm': "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm', None)
        validated_data.pop('password_confirmation', None)
        password = validated_data.pop('password')
        
        user = User.objects.create_user(
            password=password,
            **validated_data
        )
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'})

    def validate(self, attrs):
        login_input = attrs.get('username')
        password = attrs.get('password')

        if not login_input or not password:
            raise serializers.ValidationError("Both username/email and password are required.")

        user = None
        # Allow logging in with either email or username
        if '@' in login_input:
            try:
                user_obj = User.objects.get(email__iexact=login_input)
                if user_obj.check_password(password):
                    user = user_obj
            except User.DoesNotExist:
                user = None
        else:
            user = authenticate(username=login_input, password=password)
            if not user:
                try:
                    user_obj = User.objects.get(username__iexact=login_input)
                    if user_obj.check_password(password):
                        user = user_obj
                except User.DoesNotExist:
                    user = None

        if not user:
            raise serializers.ValidationError("Invalid credentials. Please check your username/email and password.")

        if not user.is_active:
            raise serializers.ValidationError("This user account is disabled.")

        refresh = RefreshToken.for_user(user)
        return {
            'user': user,
            'token': str(refresh.access_token),
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }
