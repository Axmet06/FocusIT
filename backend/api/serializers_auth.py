from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    full_name = serializers.CharField()
    phone_number = serializers.CharField(required=False, allow_blank=True)

class GrantAccessSerializer(serializers.Serializer):
    email = serializers.EmailField()
    course_id = serializers.IntegerField()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        # Передаем роль и имя на фронтенд вместе с токеном
        data['role'] = self.user.profile.role
        data['full_name'] = self.user.get_full_name() or self.user.username
        data['email'] = self.user.email
        return data
