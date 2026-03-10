from rest_framework import serializers
from .models import Customer
import hashlib

class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id', 'email', 'password', 'first_name', 'last_name', 'phone', 'address', 'created_at', 'is_active']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        # Hash password
        validated_data['password'] = hashlib.sha256(
            validated_data['password'].encode()
        ).hexdigest()
        return super().create(validated_data)

class CustomerLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
