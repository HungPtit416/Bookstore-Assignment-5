from rest_framework import serializers
from .models import Staff
import hashlib

class StaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Staff
        fields = ['id', 'email', 'password', 'first_name', 'last_name', 'phone', 'role', 'is_active', 'created_at']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        # Hash password
        validated_data['password'] = hashlib.sha256(
            validated_data['password'].encode()
        ).hexdigest()
        return super().create(validated_data)

class StaffLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
